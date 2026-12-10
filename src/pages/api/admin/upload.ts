import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { handleAdminUpload } from "../../../lib/blog/admin-handlers";
import { getOptionalPublicMediaBaseUrl } from "../../../lib/cloudflare/env";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    return await handleAdminUpload(request, env.BLOG_BUCKET, getOptionalPublicMediaBaseUrl());
  } catch (error) {
    console.error(JSON.stringify({ event: "admin_upload_error", message: String(error) }));
    return Response.json({ error: "Image upload failed." }, { status: 500 });
  }
};
