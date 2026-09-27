# SEO Plan

## Strategy

Build high-intent landing pages for conversions that are **SUPPORTED** in `SUPPORTED_FORMATS.md`. Quality over volume — no thin keyword pages.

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

/compress-pdf — **do not index** until docs/PDF_COMPRESSION.md criteria met.

Defer indexing for Office routes until EXPERIMENTAL → SUPPORTED.

## Page template requirements

Each indexable tool page includes:

- Unique `<title>` (≤60 chars target)
- Unique meta description (≤155 chars)
- Canonical URL
- Open Graph + Twitter card
- H1 matching intent
- 2–4 paragraphs: what it does, privacy/local processing, limitations
- Working embedded tool
- FAQ (3–5 questions) with structured data (`FAQPage` JSON-LD where appropriate)
- Internal links: related tools, homepage
- `noindex` until status is SUPPORTED

## Site-wide

- `/sitemap.xml` — only SUPPORTED tool URLs + core pages
- `/robots.txt` — allow crawl; disallow admin/api if any
- `metadataBase` in Next.js config
- Semantic HTML, heading hierarchy
- Performance: LCP-friendly hero, lazy conversion bundles

## Content differentiation

Emphasize: free, private, local-first, no forced signup, no artificial local limits. Do not copy competitor copy or branding.

## hreflang (future)

Prepare route structure `/[locale]/pdf-to-jpg` without implementing all locales in V1.

## Monitoring (post-launch)

- Search Console verification (manual step)
- Core Web Vitals in production

## Non-goals

- Thousands of auto-generated format permutation pages
- Keyword stuffing
- Indexing PLANNED or broken tools
