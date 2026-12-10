import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { z } from "zod";
import {
  buildSessionCookie,
  createSessionToken,
  verifyPasswordConstantTime,
} from "../../../lib/auth/session";

export const prerender = false;

const LoginSchema = z.object({
  password: z.string().min(1, "Password is required").max(256),
});

export const POST: APIRoute = async ({ request, url }) => {
  try {
    const rawBody = (await request.json().catch(() => null)) as unknown;
    const parsed = LoginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json({ error: "Password is required." }, { status: 400 });
    }

    if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
      console.error(JSON.stringify({ event: "admin_login_misconfigured" }));
      return Response.json({ error: "Admin auth secrets are not configured." }, { status: 500 });
    }

    const valid = await verifyPasswordConstantTime(parsed.data.password, env.ADMIN_PASSWORD);
    if (!valid) {
      console.warn(JSON.stringify({ event: "admin_login_failed" }));
      return Response.json({ error: "Invalid password." }, { status: 401 });
    }

    const token = await createSessionToken(env.SESSION_SECRET);
    const isHttps = url.protocol === "https:";

    return Response.json(
      { ok: true },
      {
        status: 200,
        headers: {
          "Set-Cookie": buildSessionCookie(token, isHttps),
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error(JSON.stringify({ event: "admin_login_error", message: String(error) }));
    return Response.json({ error: "Login failed." }, { status: 500 });
  }
};
