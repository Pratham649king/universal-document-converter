/** Public site origin for canonical URLs, sitemap, and robots. */
export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

/** Fixed date for sitemap `lastModified` — deterministic across builds. */
export const SITEMAP_LAST_MODIFIED = new Date("2026-09-30T00:00:00.000Z");
