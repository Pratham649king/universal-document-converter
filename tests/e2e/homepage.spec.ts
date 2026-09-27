import { test, expect } from "@playwright/test";

test("homepage shows value proposition and tools", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: /convert pdfs and images without uploading them/i,
    }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /^popular$/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /merge pdf/i }).first()).toBeVisible();
});
