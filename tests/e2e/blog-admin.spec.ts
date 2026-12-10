import { expect, test } from "@playwright/test";

// Minimal valid 1x1 emerald PNG binary
const TINY_PNG_BUFFER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "dev-admin-password-2026";

test("full R2 album CMS round-trip: auth guard → login → upload 2 PNGs → publish → /blog lightbox → /blog/[slug] → delete cleanup", async ({
  page,
}) => {
  // 1. Unauthenticated /admin redirects to /admin/login
  await page.goto("/admin", { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/admin\/login$/);

  // 2. Sign in with ADMIN_PASSWORD
  await page.getByLabel("Admin Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: /Sign In to Admin/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Album Blog Admin" })).toBeVisible();
  await expect(page.locator('[data-hydrated="true"]')).toBeVisible();

  // 3. Upload 2 valid PNG images and publish a new album post
  const uniqueTitle = `E2E Studio Dispatch ${Date.now()}`;
  await page.getByLabel("Title").fill(uniqueTitle);
  await page
    .getByLabel("Description / Caption")
    .fill("Verifying zero-database Cloudflare R2 visual albums end-to-end.");
  await page.getByLabel("Tags (comma-separated, optional)").fill("cloudflare, e2e");

  await page.locator("#album-photo-upload").setInputFiles([
    { name: "frame-one.png", mimeType: "image/png", buffer: TINY_PNG_BUFFER },
    { name: "frame-two.png", mimeType: "image/png", buffer: TINY_PNG_BUFFER },
  ]);

  await expect(page.getByText("Album Photos (2 / 24)")).toBeVisible();
  await page.getByRole("button", { name: "Publish Post" }).click();
  await expect(page.getByRole("status").filter({ hasText: uniqueTitle })).toBeVisible();

  // 4. Verify live Facebook-style feed at /blog + collage + lightbox
  await page.goto("/blog", { waitUntil: "networkidle" });
  const postHeading = page.getByRole("heading", { name: uniqueTitle });
  await expect(postHeading).toBeVisible();

  const postCard = page.locator("article", { has: postHeading });
  const firstImage = postCard.locator("img").first();
  await expect(firstImage).toBeVisible();
  const uploadedImgSrc = await firstImage.getAttribute("src");
  expect(uploadedImgSrc).toMatch(/^\/api\/media\/media\//);

  // Open lightbox and advance with keyboard
  await postCard.getByRole("button", { name: /Open photo 1 of 2/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Photo 1 of 2")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Photo 2 of 2")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  // 5. Open shareable /blog/[slug] full album page
  await postHeading.getByRole("link").click();
  await expect(page).toHaveURL(/\/blog\/e2e-studio-dispatch-/);
  await expect(page.getByRole("heading", { level: 1, name: uniqueTitle })).toBeVisible();

  // 6. Delete post from /admin and verify removal from /blog + 404 on deleted R2 media
  await page.goto("/admin", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: `Delete ${uniqueTitle}` }).click();
  await page.getByRole("button", { name: "Confirm Delete" }).click();
  await expect(page.getByText(/cleaned up all associated R2 images/i)).toBeVisible();

  await page.goto("/blog", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: uniqueTitle })).toHaveCount(0);

  if (uploadedImgSrc) {
    const mediaCheck = await page.request.get(uploadedImgSrc);
    expect(mediaCheck.status()).toBe(404);
  }
});
