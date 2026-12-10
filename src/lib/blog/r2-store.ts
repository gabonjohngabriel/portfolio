import {
  AlbumPostSchema,
  PostIndexSchema,
  normalizeTags,
  slugifyTitle,
  toPostSummary,
  type AlbumPost,
  type AlbumPostSummary,
  type CreatePostInput,
  type UpdatePostInput,
} from "./types";

// Cloudflare R2 conditional operations reference:
// https://developers.cloudflare.com/r2/api/workers/workers-api-reference/
export interface R2ObjectResult {
  key: string;
  etag: string;
  httpEtag?: string;
  size: number;
  httpMetadata?: {
    contentType?: string;
    cacheControl?: string;
  };
  body: ReadableStream<Uint8Array>;
  text(): Promise<string>;
  json<T = unknown>(): Promise<T>;
}

export interface R2PutResult {
  key: string;
  etag: string;
}

export interface R2BucketLike {
  get(
    key: string,
    options?: {
      onlyIf?: {
        etagMatches?: string;
        etagDoesNotMatch?: string;
      };
    },
  ): Promise<R2ObjectResult | null>;
  put(
    key: string,
    value: string | ArrayBuffer | ArrayBufferView | ReadableStream<Uint8Array> | Blob,
    options?: {
      httpMetadata?: {
        contentType?: string;
        cacheControl?: string;
      };
      onlyIf?: {
        etagMatches?: string;
        etagDoesNotMatch?: string;
      };
    },
  ): Promise<R2PutResult | null>;
  delete(keys: string | string[]): Promise<void>;
  list(options?: { prefix?: string; cursor?: string; limit?: number }): Promise<{
    objects: Array<{ key: string }>;
    truncated: boolean;
    cursor?: string;
  }>;
}

export const POSTS_INDEX_KEY = "posts/index.json";

export function postObjectKey(id: string): string {
  return `posts/${id}.json`;
}

export class ConcurrencyConflictError extends Error {
  constructor(message = "Could not update post index after concurrent writes.") {
    super(message);
    this.name = "ConcurrencyConflictError";
  }
}

export class PostNotFoundError extends Error {
  constructor(idOrSlug: string) {
    super(`Post not found: ${idOrSlug}`);
    this.name = "PostNotFoundError";
  }
}

interface IndexSnapshot {
  posts: AlbumPostSummary[];
  etag: string | null;
}

async function readIndexSnapshot(bucket: R2BucketLike): Promise<IndexSnapshot> {
  const object = await bucket.get(POSTS_INDEX_KEY);
  if (!object) {
    return { posts: [], etag: null };
  }

  const raw = await object.json<unknown>();
  const parsed = PostIndexSchema.safeParse(raw);
  if (!parsed.success) {
    return { posts: [], etag: object.etag };
  }

  return { posts: parsed.data.posts, etag: object.etag };
}

function sortSummariesNewestFirst(posts: AlbumPostSummary[]): AlbumPostSummary[] {
  return [...posts].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

async function mutateIndexWithRetry(
  bucket: R2BucketLike,
  mutator: (current: AlbumPostSummary[]) => AlbumPostSummary[],
  maxAttempts = 3,
): Promise<AlbumPostSummary[]> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const snapshot = await readIndexSnapshot(bucket);
    const nextPosts = sortSummariesNewestFirst(mutator(snapshot.posts));
    const payload = JSON.stringify({ version: 1 as const, posts: nextPosts });

    const putResult = await bucket.put(POSTS_INDEX_KEY, payload, {
      httpMetadata: {
        contentType: "application/json; charset=utf-8",
        cacheControl: "no-store",
      },
      onlyIf: snapshot.etag
        ? { etagMatches: snapshot.etag }
        : { etagDoesNotMatch: "*" },
    });

    if (putResult !== null) {
      return nextPosts;
    }
  }

  throw new ConcurrencyConflictError();
}

function ensureUniqueSlug(
  baseSlug: string,
  existingPosts: AlbumPostSummary[],
  excludeId?: string,
): string {
  const used = new Set(
    existingPosts.filter((p) => p.id !== excludeId).map((p) => p.slug),
  );
  if (!used.has(baseSlug)) return baseSlug;

  let suffix = 2;
  while (used.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

export interface ListPublishedOptions {
  limit?: number;
  cursor?: number;
  tag?: string;
}

export interface ListPublishedResult {
  posts: AlbumPostSummary[];
  total: number;
  nextCursor: number | null;
  tags: string[];
}

export async function listPublishedPosts(
  bucket: R2BucketLike,
  options: ListPublishedOptions = {},
): Promise<ListPublishedResult> {
  const { posts } = await readIndexSnapshot(bucket);
  const published = sortSummariesNewestFirst(
    posts.filter((p) => p.status === "published"),
  );

  const tagSet = new Set<string>();
  for (const post of published) {
    for (const t of post.tags) tagSet.add(t);
  }

  const normalizedTag = options.tag?.trim().toLowerCase();
  const filtered = normalizedTag
    ? published.filter((p) => p.tags.includes(normalizedTag))
    : published;

  const limit = Math.min(Math.max(Math.trunc(options.limit ?? 20), 1), 50);
  const offset = Math.max(Math.trunc(options.cursor ?? 0), 0);
  const slice = filtered.slice(offset, offset + limit);
  const nextCursor = offset + limit < filtered.length ? offset + limit : null;

  return {
    posts: slice,
    total: filtered.length,
    nextCursor,
    tags: Array.from(tagSet).sort(),
  };
}

export async function listAllPosts(bucket: R2BucketLike): Promise<AlbumPostSummary[]> {
  const { posts } = await readIndexSnapshot(bucket);
  return sortSummariesNewestFirst(posts);
}

export async function getPostById(
  bucket: R2BucketLike,
  id: string,
): Promise<AlbumPost | null> {
  const object = await bucket.get(postObjectKey(id));
  if (!object) return null;

  const raw = await object.json<unknown>();
  const parsed = AlbumPostSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export async function getPostBySlug(
  bucket: R2BucketLike,
  slug: string,
  options: { includeDrafts?: boolean } = {},
): Promise<AlbumPost | null> {
  const { posts } = await readIndexSnapshot(bucket);
  const match = posts.find(
    (entry) =>
      entry.slug === slug &&
      (options.includeDrafts ? true : entry.status === "published"),
  );
  if (!match) return null;
  return getPostById(bucket, match.id);
}

export async function createPost(
  bucket: R2BucketLike,
  input: CreatePostInput,
): Promise<AlbumPost> {
  const now = new Date().toISOString();
  const id = input.id ?? crypto.randomUUID();
  const desiredSlug = slugifyTitle(input.slug?.trim() || input.title);
  const snapshot = await readIndexSnapshot(bucket);
  const uniqueSlug = ensureUniqueSlug(desiredSlug, snapshot.posts);

  const images = input.images ?? [];
  const validCoverId =
    input.coverImageId && images.some((img) => img.id === input.coverImageId)
      ? input.coverImageId
      : (images[0]?.id ?? null);

  const post: AlbumPost = AlbumPostSchema.parse({
    id,
    slug: uniqueSlug,
    title: input.title,
    description: input.description ?? "",
    tags: normalizeTags(input.tags ?? []),
    status: input.status ?? "draft",
    coverImageId: validCoverId,
    images,
    createdAt: now,
    updatedAt: now,
  });

  await bucket.put(postObjectKey(post.id), JSON.stringify(post), {
    httpMetadata: {
      contentType: "application/json; charset=utf-8",
      cacheControl: "no-store",
    },
  });

  const summary = toPostSummary(post);
  await mutateIndexWithRetry(bucket, (current) => {
    const resolvedSlug = ensureUniqueSlug(post.slug, current, post.id);
    const updatedSummary: AlbumPostSummary =
      resolvedSlug === post.slug ? summary : { ...summary, slug: resolvedSlug };
    return [updatedSummary, ...current.filter((entry) => entry.id !== post.id)];
  });

  return post;
}

export async function updatePost(
  bucket: R2BucketLike,
  id: string,
  patch: UpdatePostInput,
): Promise<AlbumPost> {
  const existing = await getPostById(bucket, id);
  if (!existing) {
    throw new PostNotFoundError(id);
  }

  const snapshot = await readIndexSnapshot(bucket);
  const nextSlug =
    patch.slug !== undefined
      ? ensureUniqueSlug(slugifyTitle(patch.slug), snapshot.posts, id)
      : existing.slug;

  const nextImages = patch.images ?? existing.images;
  const requestedCover =
    patch.coverImageId !== undefined ? patch.coverImageId : existing.coverImageId;
  const validCoverId =
    requestedCover && nextImages.some((img) => img.id === requestedCover)
      ? requestedCover
      : (nextImages[0]?.id ?? null);

  const updated: AlbumPost = AlbumPostSchema.parse({
    ...existing,
    title: patch.title ?? existing.title,
    slug: nextSlug,
    description: patch.description ?? existing.description,
    tags: patch.tags !== undefined ? normalizeTags(patch.tags) : existing.tags,
    status: patch.status ?? existing.status,
    coverImageId: validCoverId,
    images: nextImages,
    updatedAt: new Date().toISOString(),
  });

  await bucket.put(postObjectKey(updated.id), JSON.stringify(updated), {
    httpMetadata: {
      contentType: "application/json; charset=utf-8",
      cacheControl: "no-store",
    },
  });

  const summary = toPostSummary(updated);
  await mutateIndexWithRetry(bucket, (current) => [
    summary,
    ...current.filter((entry) => entry.id !== updated.id),
  ]);

  // Clean up any R2 images removed during edit
  const retainedKeys = new Set(nextImages.map((img) => img.key));
  const removedKeys = existing.images
    .map((img) => img.key)
    .filter((key) => !retainedKeys.has(key));

  if (removedKeys.length > 0) {
    await bucket.delete(removedKeys);
  }

  return updated;
}

export async function deletePost(bucket: R2BucketLike, id: string): Promise<boolean> {
  const existing = await getPostById(bucket, id);
  const snapshot = await readIndexSnapshot(bucket);
  const existsInIndex = snapshot.posts.some((entry) => entry.id === id);

  if (!existing && !existsInIndex) {
    return false;
  }

  const keysToDelete = new Set<string>([postObjectKey(id)]);
  if (existing) {
    for (const img of existing.images) {
      keysToDelete.add(img.key);
    }
  }

  // Sweep any remaining objects under media/<id>/ (including abandoned uploads)
  let cursor: string | undefined;
  do {
    const listed = await bucket.list({ prefix: `media/${id}/`, cursor });
    for (const obj of listed.objects) {
      keysToDelete.add(obj.key);
    }
    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);

  await bucket.delete(Array.from(keysToDelete));

  await mutateIndexWithRetry(bucket, (current) =>
    current.filter((entry) => entry.id !== id),
  );

  return true;
}
