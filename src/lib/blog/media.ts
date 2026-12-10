import {
  MAX_IMAGE_BYTES,
  SAFE_MEDIA_KEY_REGEX,
  type AllowedImageMime,
  type ImageExtension,
} from "./types";

export interface DetectedImage {
  contentType: AllowedImageMime;
  extension: ImageExtension;
}

export type ImageValidationResult =
  | { ok: true; contentType: AllowedImageMime; extension: ImageExtension; size: number }
  | { ok: false; error: string; status: 400 | 413 | 415 };

const ID_SEGMENT_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * Inspect binary magic bytes rather than trusting client-supplied MIME headers.
 * Rejects SVG, HTML, scripts, and arbitrary binaries.
 */
export function detectImageType(bytes: Uint8Array): DetectedImage | null {
  if (bytes.byteLength < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { contentType: "image/jpeg", extension: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { contentType: "image/png", extension: "png" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { contentType: "image/webp", extension: "webp" };
  }

  // AVIF: ISO Base Media File Format with ftyp box and avif/avis brand
  if (
    bytes[4] === 0x66 && // f
    bytes[5] === 0x74 && // t
    bytes[6] === 0x79 && // y
    bytes[7] === 0x70 // p
  ) {
    const headerSlice = bytes.subarray(8, Math.min(bytes.byteLength, 32));
    const brandText = new TextDecoder("ascii").decode(headerSlice);
    if (brandText.includes("avif") || brandText.includes("avis")) {
      return { contentType: "image/avif", extension: "avif" };
    }
  }

  return null;
}

export function validateUploadedImage(bytes: Uint8Array): ImageValidationResult {
  if (bytes.byteLength === 0) {
    return { ok: false, error: "Image file is empty.", status: 400 };
  }

  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: `Image exceeds maximum allowed size of ${Math.round(MAX_IMAGE_BYTES / (1024 * 1024))} MB.`,
      status: 413,
    };
  }

  const detected = detectImageType(bytes);
  if (!detected) {
    return {
      ok: false,
      error: "Unsupported image format. Only JPEG, PNG, WebP, and AVIF images are allowed.",
      status: 415,
    };
  }

  return {
    ok: true,
    contentType: detected.contentType,
    extension: detected.extension,
    size: bytes.byteLength,
  };
}

export function buildMediaKey(
  postId: string,
  imageId: string,
  extension: ImageExtension,
): string {
  if (!ID_SEGMENT_REGEX.test(postId) || !ID_SEGMENT_REGEX.test(imageId)) {
    throw new Error("Invalid postId or imageId segment for R2 media key.");
  }
  return `media/${postId}/${imageId}.${extension}`;
}

export function isSafeMediaKey(key: string): boolean {
  if (key.includes("..") || key.includes("\\")) return false;
  return SAFE_MEDIA_KEY_REGEX.test(key);
}

export function getMediaUrl(key: string, publicBaseUrl?: string | null): string {
  const trimmedBase = publicBaseUrl?.trim().replace(/\/+$/, "");
  if (trimmedBase) {
    return `${trimmedBase}/${key}`;
  }
  return `/api/media/${key}`;
}
