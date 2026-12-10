import { getMediaUrl, isSafeMediaKey } from "./media";
import { getPostBySlug, listPublishedPosts, type R2BucketLike } from "./r2-store";

export async function handleGetPosts(
  url: URL,
  bucket: R2BucketLike,
  publicMediaBaseUrl?: string,
): Promise<Response> {
  const limitParam = Number(url.searchParams.get("limit") ?? "12");
  const cursorParam = Number(url.searchParams.get("cursor") ?? "0");
  const tag = url.searchParams.get("tag")?.trim().toLowerCase() || undefined;

  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 50) : 12;
  const cursor = Number.isFinite(cursorParam) ? Math.max(cursorParam, 0) : 0;

  const result = await listPublishedPosts(bucket, { limit, cursor, tag });
  const posts = result.posts.map((post) => ({
    ...post,
    previewImages: post.previewImages.map((img) => ({
      ...img,
      url: getMediaUrl(img.key, publicMediaBaseUrl),
    })),
  }));

  return Response.json(
    {
      posts,
      total: result.total,
      nextCursor: result.nextCursor,
      tags: result.tags,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    },
  );
}

export async function handleGetPostBySlug(
  slug: string | undefined,
  bucket: R2BucketLike,
  options: { includeDrafts?: boolean; publicMediaBaseUrl?: string } = {},
): Promise<Response> {
  const cleanSlug = slug?.trim();
  if (!cleanSlug) {
    return Response.json({ error: "Missing slug." }, { status: 400 });
  }

  const post = await getPostBySlug(bucket, cleanSlug, {
    includeDrafts: options.includeDrafts,
  });

  if (!post) {
    return Response.json({ error: "Post not found." }, { status: 404 });
  }

  return Response.json(
    {
      post: {
        ...post,
        images: post.images.map((img) => ({
          ...img,
          url: getMediaUrl(img.key, options.publicMediaBaseUrl),
        })),
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": options.includeDrafts
          ? "private, no-store"
          : "public, max-age=0, must-revalidate",
      },
    },
  );
}

export async function handleGetMedia(
  request: Request,
  rawKey: string | undefined,
  bucket: R2BucketLike,
): Promise<Response> {
  const key = rawKey ? decodeURIComponent(rawKey).replace(/^\/+/, "") : "";
  if (!isSafeMediaKey(key)) {
    return new Response("Invalid media key.", { status: 400 });
  }

  const ifNoneMatch = request.headers.get("if-none-match");
  const object = await bucket.get(key);
  if (!object) {
    return new Response("Not Found", { status: 404 });
  }

  const etag = object.httpEtag ?? `"${object.etag}"`;
  if (ifNoneMatch && (ifNoneMatch === etag || ifNoneMatch === object.etag)) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: etag,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  const headers = new Headers();
  headers.set("Content-Type", object.httpMetadata?.contentType ?? "application/octet-stream");
  headers.set(
    "Cache-Control",
    object.httpMetadata?.cacheControl ?? "public, max-age=31536000, immutable",
  );
  headers.set("ETag", etag);
  headers.set("X-Content-Type-Options", "nosniff");

  return new Response(object.body, {
    status: 200,
    headers,
  });
}
