import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import {
  handleAdminDeletePost,
  handleAdminGetPost,
  handleAdminUpdatePost,
} from "../../../../lib/blog/admin-handlers";
import { getOptionalPublicMediaBaseUrl } from "../../../../lib/cloudflare/env";

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  try {
    return await handleAdminGetPost(
      params.id,
      env.BLOG_BUCKET,
      getOptionalPublicMediaBaseUrl(),
    );
  } catch (error) {
    console.error(JSON.stringify({ event: "admin_get_post_error", message: String(error) }));
    return Response.json({ error: "Failed to fetch post." }, { status: 500 });
  }
};

export const PATCH: APIRoute = async ({ params, request }) => {
  try {
    return await handleAdminUpdatePost(
      params.id,
      request,
      env.BLOG_BUCKET,
      getOptionalPublicMediaBaseUrl(),
    );
  } catch (error) {
    console.error(JSON.stringify({ event: "admin_update_post_error", message: String(error) }));
    return Response.json({ error: "Failed to update post." }, { status: 500 });
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  try {
    return await handleAdminDeletePost(params.id, env.BLOG_BUCKET);
  } catch (error) {
    console.error(JSON.stringify({ event: "admin_delete_post_error", message: String(error) }));
    return Response.json({ error: "Failed to delete post." }, { status: 500 });
  }
};
