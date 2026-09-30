import { describe, expect, it } from "vitest";
import { getSupportedTools, TOOLS } from "@/config/tools";
import { buildToolMetadata } from "@/lib/seo/metadata";
import { buildRobotsConfig } from "@/lib/seo/robots-config";
import {
  buildSitemapEntries,
  FORBIDDEN_SITEMAP_PATHS,
  getSupportedToolPaths,
} from "@/lib/seo/sitemap-build";
import {
  breadcrumbJsonLd,
  faqPageJsonLd,
  validateJsonLdGraph,
  webApplicationJsonLd,
} from "@/lib/seo/structured-data";
import {
  assertAllSupportedToolsHaveSeo,
  getToolSeo,
} from "@/lib/seo/tool-seo";

/** Routes marked SUPPORTED in docs/SUPPORTED_FORMATS.md (public paths only). */
const DOCUMENTED_SUPPORTED_PATHS = [
  "/pdf-to-jpg",
  "/pdf-to-png",
  "/pdf-to-text",
  "/jpg-to-pdf",
  "/png-to-pdf",
  "/images-to-pdf",
  "/merge-pdf",
  "/split-pdf",
  "/rotate-pdf",
  "/reorder-pdf-pages",
  "/extract-pdf-pages",
  "/delete-pdf-pages",
  "/add-page-numbers",
  "/watermark-pdf",
  "/edit-pdf-metadata",
  "/jpg-to-png",
  "/png-to-jpg",
  "/webp-to-png",
  "/png-to-webp",
  "/jpg-to-webp",
  "/webp-to-jpg",
  "/compress-image",
  "/resize-image",
  "/txt-to-pdf",
].sort();

describe("SEO inventory", () => {
  it("registry supported tools match documented SUPPORTED paths", () => {
    expect(getSupportedToolPaths()).toEqual(DOCUMENTED_SUPPORTED_PATHS);
  });

  it("has no public routes for planned compress-pdf", () => {
    expect(TOOLS.some((t) => t.id === "compress-pdf")).toBe(false);
    expect(getSupportedToolPaths()).not.toContain("/compress-pdf");
  });

  it("has no office experimental tools in registry", () => {
    const officeIds = [
      "docx-to-pdf",
      "word-to-pdf",
      "pdf-to-word",
      "xlsx-to-pdf",
    ];
    for (const id of officeIds) {
      expect(TOOLS.some((t) => t.id === id)).toBe(false);
    }
  });

  it("every supported tool has SEO content", () => {
    expect(() => assertAllSupportedToolsHaveSeo()).not.toThrow();
  });
});

describe("tool metadata", () => {
  it("unique meta titles across supported tools", () => {
    const titles = getSupportedTools().map((t) => getToolSeo(t).metaTitle);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("meta descriptions within reasonable length", () => {
    for (const tool of getSupportedTools()) {
      const seo = getToolSeo(tool);
      expect(seo.metaTitle.length).toBeLessThanOrEqual(70);
      expect(seo.metaDescription.length).toBeGreaterThan(40);
      expect(seo.metaDescription.length).toBeLessThanOrEqual(165);
      expect(seo.faq.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("canonical alternates match tool paths", () => {
    for (const tool of getSupportedTools()) {
      const meta = buildToolMetadata(tool);
      expect(meta.alternates?.canonical).toBe(tool.path);
    }
  });
});

describe("sitemap", () => {
  const siteUrl = "https://example.test";

  it("includes homepage, privacy, and all supported tools", () => {
    const paths = buildSitemapEntries(siteUrl).map((e) => e.path);
    expect(paths).toContain("/");
    expect(paths).toContain("/privacy");
    for (const p of DOCUMENTED_SUPPORTED_PATHS) {
      expect(paths).toContain(p);
    }
  });

  it("excludes forbidden and account routes", () => {
    const urls = buildSitemapEntries(siteUrl).map((e) => e.url);
    for (const forbidden of FORBIDDEN_SITEMAP_PATHS) {
      expect(urls).not.toContain(`${siteUrl}${forbidden}`);
    }
  });

  it("uses deterministic lastModified", () => {
    const a = buildSitemapEntries(siteUrl)[0]?.lastModified.toISOString();
    const b = buildSitemapEntries(siteUrl)[0]?.lastModified.toISOString();
    expect(a).toBe(b);
    expect(a).toBe("2026-09-30T00:00:00.000Z");
  });

  it("has no duplicate canonical paths", () => {
    const paths = buildSitemapEntries(siteUrl).map((e) => e.path);
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe("robots", () => {
  it("allows public crawl and disallows account area", () => {
    const config = buildRobotsConfig("https://example.test");
    expect(config.rules.allow).toBe("/");
    expect(config.rules.disallow).toContain("/account");
    expect(config.sitemap).toBe("https://example.test/sitemap.xml");
  });
});

describe("structured data", () => {
  it("validates WebApplication, BreadcrumbList, and FAQPage shapes", () => {
    const graph = [
      webApplicationJsonLd({
        name: "Merge PDF",
        description: "Merge locally",
        url: "https://example.test/merge-pdf",
      }),
      breadcrumbJsonLd(
        [
          { name: "Home", path: "/" },
          { name: "Merge PDF", path: "/merge-pdf" },
        ],
        "https://example.test",
      ),
      faqPageJsonLd([
        { question: "Need account?", answer: "No." },
      ]),
    ];
    expect(validateJsonLdGraph(graph)).toEqual([]);
  });
});
