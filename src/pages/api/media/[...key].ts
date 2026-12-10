import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { handleGetMedia } from "../../../lib/blog/public-handlers";

export const prerender = false;

export const GET: APIRoute = async ({ request, params }) => {
  try {
    return await handleGetMedia(request, params.key, env.BLOG_BUCKET);
  } catch (error) {
    console.error(JSON.stringify({ event: "api_media_get_error", message: String(error) }));
    return new Response("Failed to stream media.", { status: 500 });
  }
};
