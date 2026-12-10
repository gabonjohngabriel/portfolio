// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  handleAdminCreatePost,
  handleAdminDeletePost,
  handleAdminListPosts,
  handleAdminUpdatePost,
  handleAdminUpload,
} from "@/lib/blog/admin-handlers";
import { MemoryR2Bucket } from "./helpers/mock-r2";

const VALID_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe("admin CRUD & R2 upload API handlers", () => {
  it("rejects SVG uploads and stores validated PNG images in R2", async () => {
    const bucket = new MemoryR2Bucket();

    const badForm = new FormData();
    badForm.append(
      "file",
      new File(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], "evil.svg", {
        type: "image/svg+xml",
      }),
    );
    const badRes = await handleAdminUpload(
      new Request("http://localhost/api/admin/upload", { method: "POST", body: badForm }),
      bucket,
    );
    expect(badRes.status).toBe(415);

    const okForm = new FormData();
    okForm.append("postId", "post_upload_1234");
    okForm.append("alt", "Release screenshot");
    okForm.append("file", new File([VALID_PNG], "shot.png", { type: "image/png" }));

    const okRes = await handleAdminUpload(
      new Request("http://localhost/api/admin/upload", { method: "POST", body: okForm }),
      bucket,
    );
    expect(okRes.status).toBe(201);
    const uploaded = (await okRes.json()) as {
      postId: string;
      image: { id: string; key: string; contentType: string; size: number; url: string };
    };
    expect(uploaded.postId).toBe("post_upload_1234");
    expect(uploaded.image.key).toMatch(/^media\/post_upload_1234\/.+\.png$/);
    expect(bucket.has(uploaded.image.key)).toBe(true);
  });

  it("supports create, edit (with removed-media cleanup), list, and delete cleanup", async () => {
    const bucket = new MemoryR2Bucket();
    const postId = "post_crud_9999";
    const k1 = `media/${postId}/img_a.png`;
    const k2 = `media/${postId}/img_b.png`;
    await bucket.put(k1, VALID_PNG);
    await bucket.put(k2, VALID_PNG);

    const createRes = await handleAdminCreatePost(
      new Request("http://localhost/api/admin/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: postId,
          title: "Field Log 01",
          description: "Testing full album lifecycle.",
          tags: ["Release", "Astro"],
          status: "published",
          coverImageId: "img_a",
          images: [
            { id: "img_a", key: k1, alt: "First", contentType: "image/png", size: 16 },
            { id: "img_b", key: k2, alt: "Second", contentType: "image/png", size: 16 },
          ],
        }),
      }),
      bucket,
    );
    expect(createRes.status).toBe(201);

    const listRes = await handleAdminListPosts(bucket);
    const listBody = (await listRes.json()) as { posts: Array<{ id: string }> };
    expect(listBody.posts).toHaveLength(1);

    // Edit post to remove img_a -> k1 deleted from R2
    const patchRes = await handleAdminUpdatePost(
      postId,
      new Request(`http://localhost/api/admin/posts/${postId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Field Log 01 (Updated)",
          images: [{ id: "img_b", key: k2, alt: "Second", contentType: "image/png", size: 16 }],
        }),
      }),
      bucket,
    );
    expect(patchRes.status).toBe(200);
    expect(bucket.has(k1)).toBe(false);
    expect(bucket.has(k2)).toBe(true);

    // Delete post -> k2 removed and list empty
    const delRes = await handleAdminDeletePost(postId, bucket);
    expect(delRes.status).toBe(200);
    expect(bucket.has(k2)).toBe(false);
    const afterList = (await (await handleAdminListPosts(bucket)).json()) as {
      posts: Array<{ id: string }>;
    };
    expect(afterList.posts).toHaveLength(0);
  });
});
