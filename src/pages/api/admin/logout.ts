import type { APIRoute } from "astro";
import { buildClearSessionCookie } from "../../../lib/auth/session";

export const prerender = false;

export const POST: APIRoute = async ({ url }) => {
  const isHttps = url.protocol === "https:";
  return Response.json(
    { ok: true },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildClearSessionCookie(isHttps),
        "Cache-Control": "no-store",
      },
    },
  );
};
