# Universal Document Converter — Master Specification

## Vision

A free, privacy-first universal document conversion website. Users convert and manipulate documents without forced accounts, without artificial daily or page limits for locally processed operations, and without watermarks on outputs.

## Non-negotiable product principles

| Principle | Implementation |
|-----------|----------------|
| No forced signup | Core tools work as guest |
| No artificial daily limits (local) | No client-side quota for local engines |
| No artificial page limits (local) | Limited only by device memory/CPU |
| No watermarks | Outputs are unmodified by branding layers |
| Local-first | File → browser → local conversion → download |
| Minimal server processing | Server only when browser cannot perform task |
| Optional accounts | Future: preferences, history metadata |
| Privacy-conscious analytics | Buckets only; no filenames or content |

Marketing language must not promise physically unlimited file size. Prefer: *No artificial page limits*, *No daily conversion limits*, *No forced signup*, *Files stay on your device whenever supported*.

## V1 scope (frozen)

### In scope

- **PDF**: render to JPG/PNG; extract text; images → PDF; merge/split/rotate/reorder/extract/delete pages; page numbers; watermark; basic metadata
- **Images**: JPG/PNG/WebP interchange; compress; resize
- **Text**: TXT → PDF
- **Office**: feasibility spike only; no indexable Office tools until fixture-validated

### Out of scope for V1

- LLM / natural-language intent UI
- Mandatory user accounts or database
- Server-side conversion (except future disclosed paths)
- Password PDF operations unless reliably testable
- Thin SEO keyword farms

## User journey (primary)

1. Drop or pick file(s)
2. Choose conversion or tool
3. Convert (progress + cancel where supported)
4. Download result
5. Start new conversion

## Technical stack

- **Monorepo**: pnpm workspaces
- **Web**: Next.js (App Router), React, TypeScript strict, Tailwind CSS, shadcn/ui, Lucide
- **Testing**: Vitest (unit), Playwright (E2E)
- **Deployment**: Static/edge-friendly; portable (Vercel/Cloudflare-class)

## Conversion abstraction

```ts
convert({ input, inputFormat, outputFormat, options }) → ConversionResult
```

`ConversionResult`: success, output Blob/File, MIME, filename, duration, warnings, structured errors.

Engines: `PDFEngine`, `ImageEngine`, `TextEngine`, `OfficeEngine` (future). `ConversionRouter` selects engine; UI never imports library specifics.

## File safety

`FileInspector`: MIME, magic bytes, extension, size, structural checks. Reject malformed input. No execution of document content. Workers for heavy CPU where beneficial.

## Privacy

Default path: document never leaves device. No silent uploads. Analytics: format pair, size/page buckets, duration, success, engine version — not filenames.

## SEO

Index only routes with **SUPPORTED** tools per `SUPPORTED_FORMATS.md`. Unique metadata, FAQs, sitemap, robots, canonical, OG, structured data where appropriate.

## Internationalization

English V1; architecture allows future locale routes and hreflang.

## Performance budgets

- Homepage must not bundle all conversion runtimes
- Dynamic import + code splitting + lazy WASM for Office (when added)
- Web Workers for PDF/image heavy work

## Security

Strict validation, secure headers, CSP where compatible, safe downloads, dependency audits, treat all uploads as untrusted.

## Roadmap (12 steps)

1. Research + freeze V1 ✓ (this document)
2. Repository + architecture
3. Production UI shell
4. File intelligence + conversion router
5. PDF engine
6. Image + text engines
7. Office feasibility
8. Accounts + analytics (optional)
9. SEO system
10. Hardening (a11y, security, perf)
11. Deployment + observability
12. Launch + growth foundation

## Definition of done (production)

TypeScript, lint, unit tests, critical E2E, production build PASS; supported tools verified; mobile/desktop UX; privacy/security/SEO/performance reviews; deployment smoke test.

## Competitor differentiation

Free + private + local-first + no forced signup + no artificial local usage limits + strong UX + honest SEO pages — without copying competitor branding or UI.
