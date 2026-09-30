import type { MetadataRoute } from "next";
import { buildSitemapEntries } from "@/lib/seo/sitemap-build";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries().map((entry) => ({
    url: entry.url,
    lastModified: entry.lastModified,
    changeFrequency: entry.path === "/" ? "weekly" : "weekly",
    priority: entry.path === "/" ? 1 : entry.path === "/privacy" ? 0.5 : 0.8,
  }));
}
