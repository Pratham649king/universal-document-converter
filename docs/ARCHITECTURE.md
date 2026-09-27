# Architecture

## Repository layout

```
universal-document-converter/
  apps/web/                 # Next.js application (UI, routes, SEO pages)
  packages/
    conversion-core/        # convert(), types, ConversionRouter
    file-inspector/         # MIME, magic bytes, validation
    pdf-engine/             # pdf-lib, pdfjs adapters
    image-engine/           # Canvas / browser image APIs
    text-engine/            # TXT → PDF
    analytics/              # Privacy-safe event helpers (client)
    ui/                     # Shared UI primitives (optional; may live in web initially)
  workers/                  # Future: dedicated worker bundles
  tests/
    fixtures/               # Synthetic test files
    e2e/                    # Playwright specs
  docs/
```

Packages are created when functionality justifies them; no empty shells.

## Layering

```
┌─────────────────────────────────────────┐
│  apps/web — pages, tool shells, SEO     │
└─────────────────┬───────────────────────┘
                  │ convert(), inspect()
┌─────────────────▼───────────────────────┐
│  conversion-core — router, registry     │
└─────────────────┬───────────────────────┘
                  │
    ┌─────────────┼─────────────┬──────────────┐
    ▼             ▼             ▼              ▼
 pdf-engine  image-engine  text-engine  office-engine (future)
```

**Rule**: React components call `convert()` and `inspectFile()` only. Engines register capabilities with the router.

## Conversion flow

1. User selects files → `file-inspector` validates
2. UI resolves `ConversionDefinition` (input/output formats, options)
3. `ConversionRouter` picks engine by capability matrix
4. Engine runs (main thread or Worker via dynamic import)
5. `ConversionResult` returned → download via object URL / FileSaver pattern

## Processing location

| Engine | Default location | Notes |
|--------|------------------|-------|
| PDF (manipulation) | Browser (pdf-lib) | Worker optional for large merges |
| PDF → image/text | Browser (pdfjs) | Memory scales with pages/DPI |
| Image | Browser (Canvas) | WebP via native decode/encode |
| Text → PDF | Browser (pdf-lib) | |
| Office | TBD | Lazy WASM; disclose if server ever used |

## Intent-based UX (future)

Tool definitions expose `intents: string[]` (e.g. `merge-pdf`, `make-smaller`) for later NL mapping without LLM in V1.

## SEO routes

Each tool route loads conversion UI + static educational content. Heavy engine code in `dynamic(() => import(...))` boundaries.

## Workers

Initial V1: engines may run on main thread with `requestIdleCallback` / chunked progress. Worker bundles added when profiling shows jank on multi-MB PDFs.

## Configuration

- `SUPPORTED_FORMATS.md` — source of truth for capabilities
- Feature flags via env for experimental engines (not indexed)

## Deployment topology (target)

- Static assets + SSR/ISR from Next.js on edge-friendly host
- No document storage service in V1
- Future: Supabase for optional accounts only

## Dependencies (V1 choices)

| Concern | Library | Rationale |
|---------|---------|-----------|
| PDF structure | pdf-lib | Merge, split, rotate, metadata |
| PDF render/text | pdfjs-dist | Rasterize pages, extract text |
| Images | Native Canvas + createImageBitmap | No native sharp in browser |
| ZIP (if needed) | fflate | Lightweight |

Office: defer until Step 7; investigate `@nutrient-sdk/viewer` alternatives, sheetjs, mammoth — each gated by fixture tests.
