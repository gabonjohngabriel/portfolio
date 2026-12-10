import { describe, expect, it } from "vitest";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  buildClearSessionCookie,
  buildSessionCookie,
  createSessionToken,
  isSameOriginMutation,
  parseCookie,
  verifyPasswordConstantTime,
  verifySessionToken,
} from "@/lib/auth/session";

const TEST_SECRET = "unit-test-hmac-secret-at-least-32-chars";

describe("Web Crypto admin auth & CSRF helpers", () => {
  it("verifies passwords in constant time", async () => {
    expect(await verifyPasswordConstantTime("correct-pass", "correct-pass")).toBe(true);
    expect(await verifyPasswordConstantTime("wrong-pass", "correct-pass")).toBe(false);
    expect(await verifyPasswordConstantTime("", "correct-pass")).toBe(false);
  });

  it("signs, verifies, rejects tampered tokens, and expires old sessions", async () => {
    const now = 1_700_000_000_000;
    const token = await createSessionToken(TEST_SECRET, now);

    expect(await verifySessionToken(token, TEST_SECRET, now + 60_000)).toBe(true);
    expect(await verifySessionToken(`${token}tampered`, TEST_SECRET, now + 60_000)).toBe(false);
    expect(await verifySessionToken(token, "wrong-secret-at-least-32-characters", now)).toBe(false);

    const afterExpiry = now + (SESSION_TTL_SECONDS + 10) * 1000;
    expect(await verifySessionToken(token, TEST_SECRET, afterExpiry)).toBe(false);
  });

  it("formats and parses HttpOnly session cookies cleanly", () => {
    const cookie = buildSessionCookie("abc.def", true);
    expect(cookie).toContain(`${SESSION_COOKIE_NAME}=abc.def`);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Secure");

    const parsed = parseCookie(`other=1; ${SESSION_COOKIE_NAME}=abc.def; theme=dark`, SESSION_COOKIE_NAME);
    expect(parsed).toBe("abc.def");

    const cleared = buildClearSessionCookie(false);
    expect(cleared).toContain("Max-Age=0");
    expect(cleared).not.toContain("Secure");
  });

  it("enforces same-origin on mutating requests while allowing GET", () => {
    expect(isSameOriginMutation(new Request("https://site.dev/api/admin/posts"))).toBe(true);

    const sameOriginPost = new Request("https://site.dev/api/admin/posts", {
      method: "POST",
      headers: { origin: "https://site.dev" },
    });
    expect(isSameOriginMutation(sameOriginPost)).toBe(true);

    const crossOriginPost = new Request("https://site.dev/api/admin/posts", {
      method: "POST",
      headers: { origin: "https://evil.example" },
    });
    expect(isSameOriginMutation(crossOriginPost)).toBe(false);

    const missingOriginDelete = new Request("https://site.dev/api/admin/posts/123", {
      method: "DELETE",
    });
    expect(isSameOriginMutation(missingOriginDelete)).toBe(false);
  });
});
