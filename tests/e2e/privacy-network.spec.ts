import { test, expect } from "@playwright/test";
import path from "node:path";

const fixtures = path.join(__dirname, "fixtures");
const onePagePdf = path.join(fixtures, "one-page.pdf");

test("local merge does not upload document bytes", async ({ page }) => {
  const largePosts: { url: string; size: number; snippet: string }[] = [];

  page.on("request", (request) => {
    const body = request.postDataBuffer();
    if (!body || body.length < 512) return;
    const snippet = body.subarray(0, 8).toString("utf8");
    largePosts.push({
      url: request.url(),
      size: body.length,
      snippet,
    });
  });

  await page.goto("/merge-pdf");
  await page.locator('input[type="file"]').setInputFiles([
    onePagePdf,
    onePagePdf,
  ]);
  await page.getByRole("button", { name: /^convert$/i }).click();
  await expect(page.getByRole("link", { name: /\.pdf/i })).toBeVisible({
    timeout: 60_000,
  });

  for (const post of largePosts) {
    expect(post.snippet).not.toMatch(/^%PDF/);
    expect(post.url).not.toContain("storage/v1/object");
  }
});

test("guest tool page works without blocking sign-in modal", async ({ page }) => {
  await page.goto("/jpg-to-png");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: /choose from device/i })).toBeVisible();
});
