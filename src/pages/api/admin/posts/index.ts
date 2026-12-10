import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import {
  handleAdminCreatePost,
  handleAdminListPosts,
} from "../../../../lib/blog/admin-handlers";
import { getOptionalPublicMediaBaseUrl } from "../../../../lib/cloudflare/env";

export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    return await handleAdminListPosts(env.BLOG_BUCKET, getOptionalPublicMediaBaseUrl());
  } catch (error) {
    console.error(JSON.stringify({ event: "admin_list_posts_error", message: String(error) }));
    return Response.json({ error: "Failed to list posts." }, { status: 500 });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    return await handleAdminCreatePost(
      request,
      env.BLOG_BUCKET,
      getOptionalPublicMediaBaseUrl(),
    );
  } catch (error) {
    console.error(JSON.stringify({ event: "admin_create_post_error", message: String(error) }));
    return Response.json({ error: "Failed to create post." }, { status: 500 });
  }
};
