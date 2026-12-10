import { describe, expect, it } from "vitest";
import {
  POSTS_INDEX_KEY,
  createPost,
  deletePost,
  getPostBySlug,
  listAllPosts,
  listPublishedPosts,
  updatePost,
} from "@/lib/blog/r2-store";
import { MemoryR2Bucket } from "./helpers/mock-r2";

describe("R2-only album store", () => {
  it("handles empty R2 bucket gracefully and creates/lists published vs draft posts", async () => {
    const bucket = new MemoryR2Bucket();
    const initial = await listPublishedPosts(bucket);
    expect(initial.posts).toEqual([]);
    expect(initial.total).toBe(0);

    const draft = await createPost(bucket, {
      title: "Draft Architecture Notes",
      description: "Work in progress notes",
      tags: ["systems"],
      status: "draft",
      images: [],
      coverImageId: null,
    });

    const pub = await createPost(bucket, {
      title: "Shipping on R2",
      description: "Visual walk through our edge asset setup.",
      tags: ["Cloudflare", "Astro"],
      status: "published",
      images: [
        {
          id: "img1",
          key: "media/post_pub/img1.png",
          alt: "Edge architecture diagram",
          contentType: "image/png",
          size: 2048,
        },
      ],
      coverImageId: "img1",
    });

    const published = await listPublishedPosts(bucket);
    expect(published.posts).toHaveLength(1);
    expect(published.posts[0]?.slug).toBe(pub.slug);
    expect(published.tags).toEqual(["astro", "cloudflare"]);

    expect(await getPostBySlug(bucket, draft.slug)).toBeNull();
    expect(await getPostBySlug(bucket, draft.slug, { includeDrafts: true })).toMatchObject({
      id: draft.id,
    });

    const all = await listAllPosts(bucket);
    expect(all).toHaveLength(2);
  });

  it("retries index.json conditional ETag writes when a concurrent update collides", async () => {
    const bucket = new MemoryR2Bucket();
    await createPost(bucket, {
      title: "First Post",
      description: "Seed post",
      tags: [],
      status: "published",
      images: [],
      coverImageId: null,
    });

    let injectedConflict = false;
    bucket.onBeforePut = async (key, store) => {
      if (key === POSTS_INDEX_KEY && !injectedConflict) {
        injectedConflict = true;
        // Simulate another tab updating posts/index.json right before our conditional put
        store.onBeforePut = undefined;
        await store.put(
          POSTS_INDEX_KEY,
          JSON.stringify({
            version: 1,
            posts: [
              {
                id: "concurrent-post-id",
                slug: "concurrent-post",
                title: "Concurrent Post",
                excerpt: "Added in parallel",
                description: "Added in parallel",
                tags: ["parallel"],
                status: "published",
                coverImageId: null,
                imageCount: 0,
                previewImages: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ],
          }),
        );
      }
    };

    await createPost(bucket, {
      title: "Second Post After Retry",
      description: "Must preserve concurrent post after ETag retry",
      tags: ["retry"],
      status: "published",
      images: [],
      coverImageId: null,
    });

    const all = await listAllPosts(bucket);
    const slugs = all.map((p) => p.slug);
    expect(slugs).toContain("concurrent-post");
    expect(slugs).toContain("second-post-after-retry");
  });

  it("deletes removed media keys on update and cleans up all media + post JSON on delete", async () => {
    const bucket = new MemoryR2Bucket();
    const postId = "post_cleanup_1";
    const key1 = `media/${postId}/img_1.png`;
    const key2 = `media/${postId}/img_2.png`;
    const orphanKey = `media/${postId}/abandoned_3.png`;

    await bucket.put(key1, new Uint8Array([1, 2, 3]));
    await bucket.put(key2, new Uint8Array([4, 5, 6]));
    await bucket.put(orphanKey, new Uint8Array([7, 8, 9]));

    await createPost(bucket, {
      id: postId,
      title: "Album Cleanup Test",
      description: "Testing media cleanup",
      tags: ["album"],
      status: "published",
      coverImageId: "img_1",
      images: [
        { id: "img_1", key: key1, alt: "One", contentType: "image/png", size: 100 },
        { id: "img_2", key: key2, alt: "Two", contentType: "image/png", size: 100 },
      ],
    });

    // Remove img_1 during edit -> key1 should be deleted from R2, key2 kept
    await updatePost(bucket, postId, {
      images: [{ id: "img_2", key: key2, alt: "Two", contentType: "image/png", size: 100 }],
    });

    expect(bucket.has(key1)).toBe(false);
    expect(bucket.has(key2)).toBe(true);

    // Delete post -> key2, orphanKey, and posts/<id>.json must all be removed
    const deleted = await deletePost(bucket, postId);
    expect(deleted).toBe(true);
    expect(bucket.has(key2)).toBe(false);
    expect(bucket.has(orphanKey)).toBe(false);
    expect(bucket.has(`posts/${postId}.json`)).toBe(false);
    expect(await listAllPosts(bucket)).toHaveLength(0);
  });
});
