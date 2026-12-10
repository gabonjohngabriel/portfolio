import { buildMediaKey, getMediaUrl, validateUploadedImage } from "./media";
import {
  ConcurrencyConflictError,
  PostNotFoundError,
  createPost,
  deletePost,
  getPostById,
  listAllPosts,
  updatePost,
  type R2BucketLike,
} from "./r2-store";
import { CreatePostInputSchema, UpdatePostInputSchema } from "./types";

const POST_ID_PARAM_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

export async function handleAdminUpload(
  request: Request,
  bucket: R2BucketLike,
  publicMediaBaseUrl?: string,
): Promise<Response> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Expected multipart/form-data payload." }, { status: 400 });
  }

  const fileField = formData.get("file");
  const rawPostId = formData.get("postId");
  const rawAlt = formData.get("alt");

  if (
    !fileField ||
    typeof fileField === "string" ||
    typeof fileField.arrayBuffer !== "function"
  ) {
    return Response.json({ error: "Missing image file field." }, { status: 400 });
  }

  const postId =
    typeof rawPostId === "string" && POST_ID_PARAM_REGEX.test(rawPostId.trim())
      ? rawPostId.trim()
      : crypto.randomUUID();

  const bytes = new Uint8Array(await fileField.arrayBuffer());
  const validation = validateUploadedImage(bytes);
  if (!validation.ok) {
    return Response.json({ error: validation.error }, { status: validation.status });
  }

  const imageId = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const key = buildMediaKey(postId, imageId, validation.extension);

  await bucket.put(key, bytes, {
    httpMetadata: {
      contentType: validation.contentType,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });

  const alt =
    typeof rawAlt === "string"
      ? rawAlt.trim().slice(0, 300)
      : fileField.name.replace(/\.[^/.]+$/, "").slice(0, 120);

  return Response.json(
    {
      postId,
      image: {
        id: imageId,
        key,
        alt,
        contentType: validation.contentType,
        size: validation.size,
        url: getMediaUrl(key, publicMediaBaseUrl),
      },
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}

export async function handleAdminListPosts(
  bucket: R2BucketLike,
  publicMediaBaseUrl?: string,
): Promise<Response> {
  const posts = await listAllPosts(bucket);
  const hydrated = posts.map((post) => ({
    ...post,
    previewImages: post.previewImages.map((img) => ({
      ...img,
      url: getMediaUrl(img.key, publicMediaBaseUrl),
    })),
  }));

  return Response.json(
    { posts: hydrated },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function handleAdminGetPost(
  id: string | undefined,
  bucket: R2BucketLike,
  publicMediaBaseUrl?: string,
): Promise<Response> {
  if (!id || !POST_ID_PARAM_REGEX.test(id)) {
    return Response.json({ error: "Invalid post ID." }, { status: 400 });
  }

  const post = await getPostById(bucket, id);
  if (!post) {
    return Response.json({ error: "Post not found." }, { status: 404 });
  }

  return Response.json(
    {
      post: {
        ...post,
        images: post.images.map((img) => ({
          ...img,
          url: getMediaUrl(img.key, publicMediaBaseUrl),
        })),
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function handleAdminCreatePost(
  request: Request,
  bucket: R2BucketLike,
  publicMediaBaseUrl?: string,
): Promise<Response> {
  const rawBody = (await request.json().catch(() => null)) as unknown;
  const parsed = CreatePostInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid post payload.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const post = await createPost(bucket, parsed.data);
    return Response.json(
      {
        post: {
          ...post,
          images: post.images.map((img) => ({
            ...img,
            url: getMediaUrl(img.key, publicMediaBaseUrl),
          })),
        },
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ConcurrencyConflictError) {
      return Response.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}

export async function handleAdminUpdatePost(
  id: string | undefined,
  request: Request,
  bucket: R2BucketLike,
  publicMediaBaseUrl?: string,
): Promise<Response> {
  if (!id || !POST_ID_PARAM_REGEX.test(id)) {
    return Response.json({ error: "Invalid post ID." }, { status: 400 });
  }

  const rawBody = (await request.json().catch(() => null)) as unknown;
  const parsed = UpdatePostInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid update payload.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const updated = await updatePost(bucket, id, parsed.data);
    return Response.json(
      {
        post: {
          ...updated,
          images: updated.images.map((img) => ({
            ...img,
            url: getMediaUrl(img.key, publicMediaBaseUrl),
          })),
        },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof PostNotFoundError) {
      return Response.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof ConcurrencyConflictError) {
      return Response.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}

export async function handleAdminDeletePost(
  id: string | undefined,
  bucket: R2BucketLike,
): Promise<Response> {
  if (!id || !POST_ID_PARAM_REGEX.test(id)) {
    return Response.json({ error: "Invalid post ID." }, { status: 400 });
  }

  try {
    const deleted = await deletePost(bucket, id);
    if (!deleted) {
      return Response.json({ error: "Post not found." }, { status: 404 });
    }
    return Response.json(
      { ok: true, id },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ConcurrencyConflictError) {
      return Response.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
