import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
] as const;

for (const vp of VIEWPORTS) {
  test(`portfolio renders cleanly with zero console errors & zero overflow on ${vp.name}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.addInitScript(() => {
      window.sessionStorage.setItem("jgg:loader-seen", "1");
    });

    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.locator("#top")).toBeVisible();
    await page.waitForTimeout(900);
    const heroWordOpacity = await page
      .locator(".opening-word")
      .first()
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity));
    expect(heroWordOpacity).toBeGreaterThanOrEqual(0.99);
    await expect(page.locator("#about")).toBeVisible();
    await expect(page.locator("#craft")).toBeVisible();
    await expect(page.locator("#work")).toBeVisible();
    await expect(page.locator("#gallery")).toBeVisible();
    await expect(page.locator("#experience")).toBeVisible();
    await expect(page.locator("#contact")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test("scroll updates --nav-progress, Radix modal works via keyboard, and Reduced Motion keeps content visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    window.sessionStorage.setItem("jgg:loader-seen", "1");
  });

  await page.goto("/", { waitUntil: "networkidle" });

  // Scroll down and confirm --nav-progress updates
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(200);
  const navProgress = await page.evaluate(() =>
    Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--nav-progress") || "0",
    ),
  );
  expect(navProgress).toBeGreaterThan(0);

  // Open Radix project case-study modal and dismiss with Escape
  const inspectBtn = page.getByRole("button", { name: /Inspect Case Study/i });
  await inspectBtn.scrollIntoViewIfNeeded();
  await inspectBtn.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  // Toggle Reduced Motion in UtilityDock and confirm 100% visibility across sections
  const reduceBtn = page.getByRole("button", { name: /Reduce Motion/i });
  await reduceBtn.click();
  await expect(page.getByRole("button", { name: /Motion Reduced/i })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  const reducedAttr = await page.evaluate(
    () => document.documentElement.dataset.reducedMotion,
  );
  expect(reducedAttr).toBe("true");

  const chapterOpacity = await page
    .locator(".portfolio-chapter")
    .first()
    .evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity));
  expect(chapterOpacity).toBeGreaterThanOrEqual(0.99);
});
