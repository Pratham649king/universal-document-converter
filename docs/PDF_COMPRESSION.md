# PDF compression (browser-local) — product decision

## Status: PLANNED (not indexed)

We do **not** ship a public “Compress PDF” tool in V1.

## What exists in code

`pdf-engine` includes a `compress-pdf` tool that re-saves the PDF via pdf-lib (structure rewrite). That can sometimes trim redundant objects but:

- **Does not recompress embedded images** in scanned or image-heavy PDFs — file size often stays the same or grows slightly.
- **Does not remove all metadata** reliably across all PDFs.
- **Cannot** apply generic lossy image recompression without risking unreadable or degraded pages.

## Why we will not advertise it yet

Promising “compress PDF” without predictable size reduction would mislead users. A honest local tool must show before/after size and open the output reliably; generic pdf-lib re-save fails that bar for most real-world files.

## Future technical approach

1. **Lossless pass (optional):** metadata cleanup + object stream optimization where safe (dedicated pass, measured).
2. **Image recompression (opt-in):** detect large JPEG/PNG streams inside PDF, re-encode with user-chosen quality, with preview/warning.
3. **Server fallback (disclosed):** only if user opts in and privacy policy allows — out of scope for local-first V1.

Until (1) and/or (2) are implemented with tests and size metrics, `compress-pdf` remains **PLANNED** with **no** sitemap route.
