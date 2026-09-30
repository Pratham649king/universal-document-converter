import { describe, expect, it } from "vitest";
import { FORBIDDEN_SITEMAP_PATHS, getSupportedToolPaths } from "@/lib/seo/sitemap-build";

describe("deployment readiness", () => {
  it("indexes all supported tool paths (24 SUPPORTED)", () => {
    expect(getSupportedToolPaths()).toHaveLength(24);
  });

  it("does not expose office or compress-pdf routes in sitemap forbidden list overlap", () => {
    const supported = getSupportedToolPaths();
    for (const forbidden of FORBIDDEN_SITEMAP_PATHS) {
      if (forbidden.startsWith("/account")) continue;
      expect(supported).not.toContain(forbidden);
    }
  });
});
