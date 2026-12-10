import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { handleGetPostBySlug } from "../../../lib/blog/public-handlers";
import { getOptionalPublicMediaBaseUrl } from "../../../lib/cloudflare/env";

export const prerender = false;

export const GET: APIRoute = async ({ params, locals }) => {
  try {
    return await handleGetPostBySlug(params.slug, env.BLOG_BUCKET, {
      includeDrafts: locals.isAdmin === true,
      publicMediaBaseUrl: getOptionalPublicMediaBaseUrl(),
    });
  } catch (error) {
    console.error(JSON.stringify({ event: "api_post_slug_error", message: String(error) }));
    return Response.json({ error: "Failed to load post." }, { status: 500 });
  }
};
