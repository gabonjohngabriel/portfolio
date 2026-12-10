import { describe, expect, it } from "vitest";
import {
  buildMediaKey,
  detectImageType,
  getMediaUrl,
  isSafeMediaKey,
  validateUploadedImage,
} from "@/lib/blog/media";
import { MAX_IMAGE_BYTES, normalizeTags, slugifyTitle } from "@/lib/blog/types";

const PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const JPEG_BYTES = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
]);
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x20,
]);
const AVIF_BYTES = new Uint8Array([
  0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66, 0x00, 0x00, 0x00, 0x00,
]);

describe("magic-byte image validation & media helpers", () => {
  it("accepts JPEG, PNG, WebP, and AVIF magic bytes", () => {
    expect(detectImageType(PNG_BYTES)).toEqual({ contentType: "image/png", extension: "png" });
    expect(detectImageType(JPEG_BYTES)).toEqual({ contentType: "image/jpeg", extension: "jpg" });
    expect(detectImageType(WEBP_BYTES)).toEqual({ contentType: "image/webp", extension: "webp" });
    expect(detectImageType(AVIF_BYTES)).toEqual({ contentType: "image/avif", extension: "avif" });
  });

  it("rejects SVG, HTML, empty payloads, and oversized files", () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const html = new TextEncoder().encode("<!doctype html><html><body>xss</body></html>");

    expect(validateUploadedImage(svg)).toMatchObject({ ok: false, status: 415 });
    expect(validateUploadedImage(html)).toMatchObject({ ok: false, status: 415 });
    expect(validateUploadedImage(new Uint8Array(0))).toMatchObject({ ok: false, status: 400 });

    const oversized = new Uint8Array(MAX_IMAGE_BYTES + 1);
    oversized.set(PNG_BYTES, 0);
    expect(validateUploadedImage(oversized)).toMatchObject({ ok: false, status: 413 });
  });

  it("validates safe media keys and rejects path traversal or non-media prefixes", () => {
    const key = buildMediaKey("post_1234", "img_5678", "webp");
    expect(key).toBe("media/post_1234/img_5678.webp");
    expect(isSafeMediaKey(key)).toBe(true);

    expect(isSafeMediaKey("posts/index.json")).toBe(false);
    expect(isSafeMediaKey("media/../posts/index.json")).toBe(false);
    expect(isSafeMediaKey("media/post_1/evil.svg")).toBe(false);
    expect(isSafeMediaKey("media/post_1/sub/pic.png")).toBe(false);
  });

  it("formats media URLs using proxy fallback or optional R2_PUBLIC_BASE_URL", () => {
    expect(getMediaUrl("media/p1/i1.png")).toBe("/api/media/media/p1/i1.png");
    expect(getMediaUrl("media/p1/i1.png", "https://media.example.com/")).toBe(
      "https://media.example.com/media/p1/i1.png",
    );
  });

  it("slugifies titles and deduplicates normalized tags", () => {
    expect(slugifyTitle("Shipping Astro 7 + R2 Albums!!")).toBe("shipping-astro-7-r2-albums");
    expect(normalizeTags([" Cloudflare ", "cloudflare", "Design System", ""])).toEqual([
      "cloudflare",
      "design-system",
    ]);
  });
});
