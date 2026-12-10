// Astro 7 + @astrojs/cloudflare on-demand SSR endpoint
// Source: https://docs.astro.build/en/guides/integrations-guide/cloudflare/
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { handleGetPosts } from "../../../lib/blog/public-handlers";
import { getOptionalPublicMediaBaseUrl } from "../../../lib/cloudflare/env";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  try {
    return await handleGetPosts(url, env.BLOG_BUCKET, getOptionalPublicMediaBaseUrl());
  } catch (error) {
    console.error(JSON.stringify({ event: "api_posts_list_error", message: String(error) }));
    return Response.json({ error: "Failed to load posts." }, { status: 500 });
  }
};
