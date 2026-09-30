import { test, expect } from "@playwright/test";
import path from "node:path";

const fixtures = path.join(__dirname, "fixtures");
const onePage = path.join(fixtures, "one-page.pdf");
const multiPage = path.join(fixtures, "multi-page.pdf");

async function convertAndDownload(
  page: import("@playwright/test").Page,
  route: string,
  filePath: string | string[],
  downloadPattern: RegExp,
  beforeConvert?: () => Promise<void>,
) {
  await page.goto(route);
  await page.locator('input[type="file"]').setInputFiles(filePath);
  if (beforeConvert) await beforeConvert();
  await page.getByRole("button", { name: /^convert$/i }).click();
  const link = page.getByRole("link", { name: downloadPattern });
  await expect(link).toBeVisible({ timeout: 90_000 });
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^blob:/);
  return href!;
}

test("pdf to jpg", async ({ page }) => {
  await convertAndDownload(page, "/pdf-to-jpg", onePage, /page-1\.jpg/i);
});

test("pdf to png", async ({ page }) => {
  await convertAndDownload(page, "/pdf-to-png", onePage, /page-1\.png/i);
});

test("pdf to text", async ({ page }) => {
  await convertAndDownload(page, "/pdf-to-text", onePage, /extracted\.txt/i);
});

test("merge pdf", async ({ page }) => {
  await convertAndDownload(page, "/merge-pdf", [onePage, onePage], /merged\.pdf/i);
});

test("split pdf", async ({ page }) => {
  await page.goto("/split-pdf");
  await page.locator('input[type="file"]').setInputFiles(onePage);
  await page.getByRole("button", { name: /^convert$/i }).click();
  await expect(page.getByRole("link", { name: /page-/i }).first()).toBeVisible({
    timeout: 90_000,
  });
});

test("delete pdf pages", async ({ page }) => {
  await convertAndDownload(
    page,
    "/delete-pdf-pages",
    multiPage,
    /edited\.pdf/i,
    async () => {
      await page.getByLabel(/pages to delete/i).fill("2");
    },
  );
});

test("reorder pdf pages", async ({ page }) => {
  await page.goto("/reorder-pdf-pages");
  await page.locator('input[type="file"]').setInputFiles(multiPage);
  await expect(page.getByRole("button", { name: /^convert$/i })).toBeEnabled({
    timeout: 90_000,
  });
  await page.getByRole("button", { name: /^convert$/i }).click();
  await expect(page.getByRole("link", { name: /reordered\.pdf/i })).toBeVisible({
    timeout: 90_000,
  });
});

test("rotate pdf", async ({ page }) => {
  await convertAndDownload(page, "/rotate-pdf", onePage, /rotated\.pdf/i);
});

test("jpg to png", async ({ page }) => {
  await convertAndDownload(
    page,
    "/jpg-to-png",
    path.join(fixtures, "sample.jpg"),
    /converted\.png/i,
  );
});

test("png to jpg", async ({ page }) => {
  await convertAndDownload(
    page,
    "/png-to-jpg",
    path.join(fixtures, "sample.png"),
    /converted\.jpg/i,
  );
});

test("malformed pdf shows error", async ({ page }) => {
  await page.goto("/merge-pdf");
  await page.locator('input[type="file"]').setInputFiles(
    path.join(fixtures, "malformed.pdf"),
  );
  await page.getByRole("button", { name: /^convert$/i }).click();
  await expect(page.getByRole("alert")).toBeVisible({ timeout: 30_000 });
});

test("revokes object URLs on reset", async ({ page }) => {
  await page.goto("/txt-to-pdf");
  await page.locator('input[type="file"]').setInputFiles(
    path.join(fixtures, "sample.txt"),
  );
  await page.getByRole("button", { name: /^convert$/i }).click();
  const link = page.getByRole("link", { name: /\.pdf/i });
  await expect(link).toBeVisible({ timeout: 60_000 });
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^blob:/);
  await page.getByRole("button", { name: /convert another/i }).click();
  await expect(link).toHaveCount(0);
});
