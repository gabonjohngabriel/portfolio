import { z } from "zod";

export const ALLOWED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number];
export type ImageExtension = "jpg" | "png" | "webp" | "avif";
export type PostStatus = "draft" | "published";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGES_PER_POST = 24;
export const MAX_TAGS_PER_POST = 8;

export const SAFE_MEDIA_KEY_REGEX =
  /^media\/[a-zA-Z0-9_-]{1,64}\/[a-zA-Z0-9_-]{1,64}\.(jpg|png|webp|avif)$/;

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const AlbumImageSchema = z.object({
  id: z.string().min(1).max(64),
  key: z.string().regex(SAFE_MEDIA_KEY_REGEX, "Invalid media storage key"),
  alt: z.string().max(300).default(""),
  contentType: z.enum(ALLOWED_IMAGE_MIMES),
  size: z.number().int().positive().max(MAX_IMAGE_BYTES),
  width: z.number().int().positive().max(20000).optional(),
  height: z.number().int().positive().max(20000).optional(),
});

export type AlbumImage = z.infer<typeof AlbumImageSchema>;

export const PostStatusSchema = z.enum(["draft", "published"]);

export const AlbumPostSchema = z.object({
  id: z.string().min(1).max(64),
  slug: z.string().min(1).max(120).regex(SLUG_REGEX),
  title: z.string().trim().min(1).max(140),
  description: z.string().max(10000).default(""),
  tags: z.array(z.string().min(1).max(32)).max(MAX_TAGS_PER_POST).default([]),
  status: PostStatusSchema,
  coverImageId: z.string().min(1).max(64).nullable(),
  images: z.array(AlbumImageSchema).max(MAX_IMAGES_PER_POST).default([]),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type AlbumPost = z.infer<typeof AlbumPostSchema>;

export const AlbumPostSummarySchema = z.object({
  id: z.string().min(1).max(64),
  slug: z.string().min(1).max(120).regex(SLUG_REGEX),
  title: z.string().trim().min(1).max(140),
  excerpt: z.string().max(400),
  description: z.string().max(10000),
  tags: z.array(z.string().min(1).max(32)).max(MAX_TAGS_PER_POST),
  status: PostStatusSchema,
  coverImageId: z.string().min(1).max(64).nullable(),
  imageCount: z.number().int().min(0).max(MAX_IMAGES_PER_POST),
  previewImages: z.array(AlbumImageSchema).max(4),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type AlbumPostSummary = z.infer<typeof AlbumPostSummarySchema>;

export const PostIndexSchema = z.object({
  version: z.literal(1),
  posts: z.array(AlbumPostSummarySchema),
});

export type PostIndex = z.infer<typeof PostIndexSchema>;

export const CreatePostInputSchema = z.object({
  id: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{8,64}$/, "Invalid post ID")
    .optional(),
  title: z.string().trim().min(1, "Title is required").max(140),
  slug: z
    .string()
    .trim()
    .max(100)
    .optional(),
  description: z.string().max(10000).optional().default(""),
  tags: z.array(z.string().trim().max(32)).max(MAX_TAGS_PER_POST).optional().default([]),
  status: PostStatusSchema.optional().default("draft"),
  coverImageId: z.string().min(1).max(64).nullable().optional().default(null),
  images: z.array(AlbumImageSchema).max(MAX_IMAGES_PER_POST).optional().default([]),
});

export type CreatePostInput = z.infer<typeof CreatePostInputSchema>;

export const UpdatePostInputSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  slug: z.string().trim().min(1).max(100).optional(),
  description: z.string().max(10000).optional(),
  tags: z.array(z.string().trim().max(32)).max(MAX_TAGS_PER_POST).optional(),
  status: PostStatusSchema.optional(),
  coverImageId: z.string().min(1).max(64).nullable().optional(),
  images: z.array(AlbumImageSchema).max(MAX_IMAGES_PER_POST).optional(),
});

export type UpdatePostInput = z.infer<typeof UpdatePostInputSchema>;

export function slugifyTitle(input: string): string {
  const slug = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
  return slug || "untitled-album";
}

export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const raw of tags) {
    const clean = raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_ ]+/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 32);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      normalized.push(clean);
    }
    if (normalized.length >= MAX_TAGS_PER_POST) break;
  }
  return normalized;
}

export function buildExcerpt(description: string, maxLength = 220): string {
  const singleLine = description.replace(/\s+/g, " ").trim();
  if (singleLine.length <= maxLength) return singleLine;
  return `${singleLine.slice(0, maxLength - 1).trimEnd()}…`;
}

export function toPostSummary(post: AlbumPost): AlbumPostSummary {
  const orderedImages = [...post.images];
  if (post.coverImageId) {
    const coverIdx = orderedImages.findIndex((img) => img.id === post.coverImageId);
    if (coverIdx > 0) {
      const [cover] = orderedImages.splice(coverIdx, 1);
      if (cover) orderedImages.unshift(cover);
    }
  }

  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: buildExcerpt(post.description),
    description: post.description,
    tags: post.tags,
    status: post.status,
    coverImageId: post.coverImageId,
    imageCount: post.images.length,
    previewImages: orderedImages.slice(0, 4),
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}
