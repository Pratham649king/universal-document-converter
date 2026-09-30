# SEO Plan

## Strategy

Build high-intent landing pages for conversions that are **SUPPORTED** in `SUPPORTED_FORMATS.md`. Quality over volume — no thin keyword pages.

## Indexable inventory (source of truth)

All public paths come from `apps/web/src/config/tools.ts` where `status === "supported"`. Must stay aligned with `docs/SUPPORTED_FORMATS.md`.

**25 indexable tool routes** (PDF, image, text) — see `apps/web/src/lib/seo/seo.test.ts` (`DOCUMENTED_SUPPORTED_PATHS`).

**Excluded from index**

| Item | Reason |
|------|--------|
| `/compress-pdf` | PLANNED — no public route |
| Office/WASM tools | EXPERIMENTAL / NOT_RECOMMENDED — no public routes |
| `/account/*` | Private; `robots` disallow + `noindex` layout |
| Sign-in / API / test routes | Not in sitemap |

## Implementation (web app)

| Area | Location |
|------|----------|
| Per-tool copy, FAQ, related links | `apps/web/src/lib/seo/tool-seo.ts` |
| Metadata (title, description, canonical, OG, Twitter) | `apps/web/src/lib/seo/metadata.ts`, `make-tool-page.tsx` |
| JSON-LD (WebApplication, BreadcrumbList, FAQPage) | `apps/web/src/lib/seo/structured-data.ts`, `components/seo/json-ld.tsx` |
| Sitemap | `apps/web/src/lib/seo/sitemap-build.ts` → `app/sitemap.ts` |
| Robots | `apps/web/src/lib/seo/robots-config.ts` → `app/robots.ts` |
| Site URL / canonical base | `NEXT_PUBLIC_SITE_URL` + `metadataBase` in `app/layout.tsx` |

Deterministic sitemap: fixed `lastModified` (`SITEMAP_LAST_MODIFIED` in `site-url.ts`).

## Priority routes (launch order)

1. /pdf-to-jpg
2. /jpg-to-pdf
3. /png-to-pdf
4. /pdf-to-png
5. /pdf-to-text
6. /merge-pdf
7. /split-pdf
8. /rotate-pdf
9. /txt-to-pdf
10. /jpg-to-webp, /png-to-webp, /webp-to-jpg, /webp-to-png
11. /compress-image, /resize-image

Additional SUPPORTED PDF tools (extract, delete, reorder, watermark, page numbers, metadata, images-to-pdf, etc.) are indexable with the same template.

/compress-pdf — **do not index** until docs/PDF_COMPRESSION.md criteria met.

Defer indexing for Office routes until EXPERIMENTAL → SUPPORTED (no public routes today).

## Page template requirements

Each indexable tool page includes:

- Unique `<title>` (absolute title in metadata; target ≤60 chars)
- Unique meta description (≤155 chars)
- Canonical URL (`alternates.canonical`)
- Open Graph + Twitter card (`summary`)
- H1 = tool title; short lead = registry description
- Sections: what it does, how to use, processing/privacy, limitations, FAQ, related tools
- Working embedded tool (client bundle; engines lazy-loaded via `convertForTool`)
- FAQ visible on page + `FAQPage` JSON-LD
- `noindex` on non-supported tools (404 via `ToolPage`)

## Site-wide

- `/sitemap.xml` — homepage, `/privacy`, SUPPORTED tools only
- `/robots.txt` — allow `/`; disallow `/account`; point to sitemap
- `metadataBase` in Next.js root layout
- Semantic HTML, one H1, breadcrumb nav + `BreadcrumbList` JSON-LD

## Search Console / Bing (architecture only)

1. Set `NEXT_PUBLIC_SITE_URL` to the production origin (no trailing slash).
2. Deploy; confirm `/robots.txt` and `/sitemap.xml` on that host.
3. **Google Search Console:** add property → URL prefix → verify via DNS TXT or HTML file in `public/` (token supplied by Google — do not commit real tokens).
4. **Bing Webmaster Tools:** import from GSC or add site → verify via DNS or XML file in `public/`.
5. Submit sitemap URL: `{NEXT_PUBLIC_SITE_URL}/sitemap.xml`.

Do not invent verification tokens in the repo.

## Content differentiation

Emphasize: free, private, local-first, no forced signup, no artificial local limits, no branding watermarks (except user-driven Watermark PDF tool). No “best converter”, “100% secure”, or “unlimited file size” claims.

## hreflang (future)

Prepare route structure `/[locale]/pdf-to-jpg` without implementing all locales in V1.

## Monitoring (post-launch)

- Search Console / Bing after verification
- Core Web Vitals in production (Step 10)

## Non-goals

- Thousands of auto-generated format permutation pages
- Keyword stuffing
- Indexing PLANNED or broken tools
- Fabricated ratings, reviews, or price offers in JSON-LD
