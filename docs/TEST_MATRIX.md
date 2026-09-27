# Test Matrix

## Automation layers

| Layer | Tool | Scope |
|-------|------|-------|
| Typecheck | `tsc` / `pnpm typecheck` | All packages |
| Lint | ESLint | apps + packages |
| Unit | Vitest | engines, inspector, router |
| E2E | Playwright | critical user paths per SUPPORTED tool |
| Build | `next build` | apps/web |

## Fixtures (`tests/fixtures/`)

Synthetic only — never real personal documents.

| Fixture | Purpose |
|---------|---------|
| tiny.pdf (1 page) | Smoke |
| multi-page.pdf (5–10 pages) | Split/merge |
| corrupt.pdf | Error handling |
| tiny.jpg / tiny.png / tiny.webp | Image tools |
| unicode-name-файл.pdf | Filename handling (download suggested name sanitized) |
| large-ish.pdf (optional, gitignored or generated in CI) | Perf stress |

## Unit test coverage targets

- `file-inspector`: magic bytes, MIME mismatch, size limits
- `conversion-core`: router selects correct engine; unknown pair fails gracefully
- `pdf-engine`: merge 2 PDFs; split; rotate 90°
- `image-engine`: png→jpg roundtrip size > 0
- `text-engine`: txt→pdf byte length > 0
- `account-core`: conversion payload forbidden keys; preference validation; display name sanitization

## E2E critical paths

1. Homepage load → value prop + Popular section
2. /extract-pdf-pages: multi-page fixture → blob download
3. `conversions.spec.ts`: png→webp, webp→png, compress (size summary), resize, txt→pdf
4. Guest: `/merge-pdf` (or existing paths) without auth env — no blocking modals
5. Mobile viewport: homepage usable (manual / future axe)

## Accessibility checks

- axe in Playwright on homepage + one tool page (Step 10)
- Keyboard: reach convert button, focus visible

## Privacy verification

- Network idle during local conversion: no POST of file body (Playwright `route` or HAR assertion)

## Promotion gate

Tool moves to SUPPORTED only when:

- [ ] Unit tests pass for tool
- [ ] E2E happy path pass
- [ ] Limitations documented on page
- [ ] SEO metadata present

## CI (target)

```yaml
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e (optional on PR; required on main)
```
