import { test, expect } from "@playwright/test";
import path from "node:path";

const fixtures = path.join(__dirname, "fixtures");

async function convertAndDownload(
  page: import("@playwright/test").Page,
  route: string,
  filePath: string,
  downloadName: RegExp,
) {
  await page.goto(route);
  await page.locator('input[type="file"]').setInputFiles(filePath);
  await page.getByRole("button", { name: /^convert$/i }).click();
  const link = page.getByRole("link", { name: downloadName });
  await expect(link).toBeVisible({ timeout: 60_000 });
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^blob:/);
}

test("png to webp", async ({ page }) => {
  await convertAndDownload(
    page,
    "/png-to-webp",
    path.join(fixtures, "sample.png"),
    /converted\.webp/i,
  );
});

test("webp to png", async ({ page }) => {
  await convertAndDownload(
    page,
    "/webp-to-png",
    path.join(fixtures, "sample.webp"),
    /converted\.png/i,
  );
});

test("compress image shows size summary", async ({ page }) => {
  await page.goto("/compress-image");
  await page.locator('input[type="file"]').setInputFiles(
    path.join(fixtures, "sample.png"),
  );
  await page.getByRole("button", { name: /^convert$/i }).click();
  await expect(page.getByText(/original:/i)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole("link", { name: /\.(png|jpg|webp)/i })).toBeVisible();
});

test("resize image with width", async ({ page }) => {
  await page.goto("/resize-image");
  await page.locator('input[type="file"]').setInputFiles(
    path.join(fixtures, "sample.png"),
  );
  await page.getByLabel(/width/i).fill("64");
  await page.getByRole("button", { name: /^convert$/i }).click();
  await expect(page.getByRole("link", { name: /resized\./i })).toBeVisible({
    timeout: 60_000,
  });
});

test("txt to pdf", async ({ page }) => {
  await convertAndDownload(
    page,
    "/txt-to-pdf",
    path.join(fixtures, "sample.txt"),
    /\.pdf/i,
  );
});
