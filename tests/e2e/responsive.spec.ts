import { test, expect } from "@playwright/test";

const widths = [320, 375, 768, 1024, 1440] as const;

const routes = [
  { label: "homepage", path: "/" },
  { label: "pdf tool", path: "/merge-pdf" },
  { label: "image tool", path: "/compress-image" },
  { label: "account sign-in", path: "/account/sign-in" },
  { label: "account history", path: "/account/history" },
  { label: "privacy data", path: "/account/privacy-data" },
];

for (const width of widths) {
  for (const route of routes) {
    test(`layout ${width}px: ${route.label}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route.path);
      const overflow = await page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth - root.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(2);
      await expect(page.locator("body")).toBeVisible();
    });
  }
}
