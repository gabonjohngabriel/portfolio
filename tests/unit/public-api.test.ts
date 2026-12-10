import { describe, expect, it } from "vitest";
import {
  handleGetMedia,
  handleGetPostBySlug,
  handleGetPosts,
} from "@/lib/blog/public-handlers";
import { createPost } from "@/lib/blog/r2-store";
import { MemoryR2Bucket } from "./helpers/mock-r2";

describe("public blog & media API handlers", () => {
  it("lists only published posts and attaches resolved media URLs", async () => {
    const bucket = new MemoryR2Bucket();
    await createPost(bucket, {
      title: "Hidden Draft",
      description: "Should not appear publicly",
      tags: ["internal"],
      status: "draft",
      images: [],
      coverImageId: null,
    });
    await createPost(bucket, {
      title: "Public Launch Album",
      description: "Snapshots from deploy day",
      tags: ["launch", "cloudflare"],
      status: "published",
      coverImageId: "img_1",
      images: [
        {
          id: "img_1",
          key: "media/p_pub/img_1.png",
          alt: "Deploy dashboard",
          contentType: "image/png",
          size: 512,
        },
      ],
    });

    const response = await handleGetPosts(new URL("http://localhost/api/posts?limit=10"), bucket);
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      posts: Array<{ slug: string; previewImages: Array<{ url: string }> }>;
      total: number;
    };
    expect(body.total).toBe(1);
    expect(body.posts[0]?.slug).toBe("public-launch-album");
    expect(body.posts[0]?.previewImages[0]?.url).toBe("/api/media/media/p_pub/img_1.png");
  });

  it("hides drafts from public slug lookup unless includeDrafts is true", async () => {
    const bucket = new MemoryR2Bucket();
    const draft = await createPost(bucket, {
      title: "Private Preview",
      description: "Admin-only draft",
      tags: [],
      status: "draft",
      images: [],
      coverImageId: null,
    });

    const anonRes = await handleGetPostBySlug(draft.slug, bucket);
    expect(anonRes.status).toBe(404);

    const adminRes = await handleGetPostBySlug(draft.slug, bucket, { includeDrafts: true });
    expect(adminRes.status).toBe(200);
  });

  it("streams validated media with ETag/304 support and blocks unsafe keys", async () => {
    const bucket = new MemoryR2Bucket();
    const key = "media/post_1/photo_1.png";
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]);
    await bucket.put(key, bytes, {
      httpMetadata: {
        contentType: "image/png",
        cacheControl: "public, max-age=31536000, immutable",
      },
    });

    const badRes = await handleGetMedia(
      new Request("http://localhost/api/media/posts/index.json"),
      "posts/index.json",
      bucket,
    );
    expect(badRes.status).toBe(400);

    const okRes = await handleGetMedia(
      new Request(`http://localhost/api/media/${key}`),
      key,
      bucket,
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("content-type")).toBe("image/png");
    expect(okRes.headers.get("x-content-type-options")).toBe("nosniff");
    const etag = okRes.headers.get("etag");
    expect(etag).toBeTruthy();

    const notModified = await handleGetMedia(
      new Request(`http://localhost/api/media/${key}`, {
        headers: { "if-none-match": etag ?? "" },
      }),
      key,
      bucket,
    );
    expect(notModified.status).toBe(304);
  });
});
