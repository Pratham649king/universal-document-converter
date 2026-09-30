import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = [
  { name: "homepage", path: "/" },
  { name: "merge pdf tool", path: "/merge-pdf" },
  { name: "compress image tool", path: "/compress-image" },
  { name: "privacy", path: "/privacy" },
  { name: "account sign-in", path: "/account/sign-in" },
];

for (const { name, path } of pages) {
  test(`a11y smoke (axe): ${name}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      results.violations,
      `${name} violations: ${JSON.stringify(results.violations, null, 2)}`,
    ).toEqual([]);
  });
}

test("keyboard reaches convert on tool page", async ({ page }) => {
  await page.goto("/png-to-webp");
  await page.keyboard.press("Tab");
  let found = false;
  for (let i = 0; i < 30; i++) {
    const active = page.locator(":focus");
    const text = (await active.textContent())?.toLowerCase() ?? "";
    if (text.includes("choose") || text.includes("convert")) {
      found = true;
      break;
    }
    await page.keyboard.press("Tab");
  }
  expect(found).toBe(true);
});
