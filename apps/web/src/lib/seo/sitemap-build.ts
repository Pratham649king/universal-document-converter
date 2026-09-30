import { getSupportedTools, TOOLS, type ToolDefinition } from "@/config/tools";
import { getSiteUrl, SITEMAP_LAST_MODIFIED } from "@/lib/seo/site-url";

export const INDEXABLE_STATIC_PATHS = ["/", "/privacy"] as const;

/** Paths that must never appear in the sitemap (planned, experimental, or private). */
export const FORBIDDEN_SITEMAP_PATHS = [
  "/compress-pdf",
  "/docx-to-pdf",
  "/word-to-pdf",
  "/pdf-to-word",
  "/xlsx-to-pdf",
  "/pptx-to-pdf",
  "/odt-to-pdf",
  "/xlsx-to-csv",
  "/docx-to-txt",
  "/csv-to-xlsx",
  "/account",
  "/account/sign-in",
  "/account/profile",
  "/account/preferences",
  "/account/favorites",
  "/account/history",
  "/account/privacy-data",
] as const;

export interface SitemapEntry {
  url: string;
  path: string;
  lastModified: Date;
}

export function buildSitemapEntries(siteUrl = getSiteUrl()): SitemapEntry[] {
  const tools = getSupportedTools();
  const staticEntries: SitemapEntry[] = INDEXABLE_STATIC_PATHS.map((path) => ({
    path,
    url: path === "/" ? siteUrl : `${siteUrl}${path}`,
    lastModified: SITEMAP_LAST_MODIFIED,
  }));

  const toolEntries: SitemapEntry[] = tools.map((t) => ({
    path: t.path,
    url: `${siteUrl}${t.path}`,
    lastModified: SITEMAP_LAST_MODIFIED,
  }));

  return [...staticEntries, ...toolEntries];
}

export function getSupportedToolPaths(): string[] {
  return getSupportedTools()
    .map((t) => t.path)
    .sort();
}

export function findNonSupportedPublicTools(): ToolDefinition[] {
  return TOOLS.filter((t) => t.status !== "supported");
}
