import { defineMiddleware } from "astro:middleware";
import { env } from "cloudflare:workers";
import {
  SESSION_COOKIE_NAME,
  isSameOriginMutation,
  parseCookie,
  verifySessionToken,
} from "./lib/auth/session";

export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.isAdmin = false;

  if (context.isPrerendered) {
    return next();
  }

  const { pathname } = context.url;
  const cookieHeader = context.request.headers.get("cookie");
  const token = parseCookie(cookieHeader, SESSION_COOKIE_NAME);
  const sessionSecret = env.SESSION_SECRET;

  if (token && sessionSecret) {
    context.locals.isAdmin = await verifySessionToken(token, sessionSecret);
  }

  // Enforce same-origin CSRF protection on all mutating /api/admin/* calls
  if (pathname.startsWith("/api/admin/")) {
    if (!isSameOriginMutation(context.request)) {
      return Response.json(
        { error: "Cross-origin admin mutations are forbidden." },
        { status: 403 },
      );
    }

    if (pathname !== "/api/admin/login" && !context.locals.isAdmin) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }
  }

  // Redirect unauthenticated browsers away from /admin dashboard to /admin/login
  if (pathname === "/admin" || (pathname.startsWith("/admin/") && pathname !== "/admin/login")) {
    if (!context.locals.isAdmin) {
      return context.redirect("/admin/login", 302);
    }
  }

  return next();
});
