import { test, expect } from "@playwright/test";
import path from "node:path";

const fixturePath = path.join(__dirname, "fixtures", "multi-page.pdf");

test("extract pdf pages produces a download", async ({ page }) => {
  await page.goto("/extract-pdf-pages");

  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles(fixturePath);

  await page.getByLabel(/pages to extract/i).fill("1,3");

  await expect(page.getByText(/\d+ pages detected/i)).toBeVisible({
    timeout: 30_000,
  });

  await page.getByRole("button", { name: /^convert$/i }).click();

  await expect(page.getByRole("link", { name: /extracted\.pdf/i })).toBeVisible({
    timeout: 60_000,
  });

  const href = await page.getByRole("link", { name: /extracted\.pdf/i }).getAttribute("href");
  expect(href).toMatch(/^blob:/);
});
