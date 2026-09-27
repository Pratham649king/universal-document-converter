import { test, expect } from "@playwright/test";

test("homepage shows value proposition and tools", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: /convert documents without sending them to the cloud/i,
    }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /merge pdf/i }).first()).toBeVisible();
});
