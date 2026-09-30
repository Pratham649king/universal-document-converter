import { getSiteUrl } from "@/lib/seo/site-url";

export const ROBOTS_DISALLOW_PREFIXES = ["/account"] as const;

export function buildRobotsConfig(siteUrl = getSiteUrl()) {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...ROBOTS_DISALLOW_PREFIXES],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
