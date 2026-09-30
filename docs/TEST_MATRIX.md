# Test Matrix

## Automation layers

| Layer | Tool | Scope |
|-------|------|-------|
| Typecheck | `tsc` / `pnpm typecheck` | All packages; **`pnpm run build:packages`** (`./packages/*`, topological) runs before recursive `tsc` on clean CI |
| Lint | ESLint | apps + packages |
| Unit | Vitest | engines, inspector, router |
| E2E | Playwright | critical user paths per SUPPORTED tool; Step 10: axe, responsive, hardening smoke, privacy network; **`pnpm test:e2e` runs `prepare:e2e` (`build:packages`) before `next dev`** |
| CI | GitHub Actions `.github/workflows/ci.yml` | verify + Playwright on PR/push |
| SEO unit | Vitest (`apps/web`) | sitemap, robots, metadata, JSON-LD, SUPPORTED inventory |
| Security unit | Vitest (`apps/web`, `file-inspector`) | JSON-LD escape, client env grep, file spoofing |
| Deployment readiness | Vitest (`apps/web`) | 24 supported routes, sitemap exclusions, workspace build prep (typecheck + E2E) |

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
- `account-core`: conversion payload forbidden keys; preference validation; display name sanitization; static Supabase migration/repository audits; optional live RLS — automated (`pnpm test:rls-live:auto` + `.env.rls-admin-test.local`) or manual (`pnpm test:rls-live` + `.env.rls-test.local`)

## E2E critical paths

1. Homepage load → value prop + Popular section
2. /extract-pdf-pages: multi-page fixture → blob download
3. `conversions.spec.ts`: png→webp, webp→png, compress (size summary), resize, txt→pdf
4. Guest: `/merge-pdf` (or existing paths) without auth env — no blocking modals
5. Mobile viewport: homepage usable (manual / future axe)

## Accessibility checks

- axe in Playwright on homepage, merge-pdf, compress-image, privacy, sign-in (`tests/e2e/accessibility.spec.ts`)
- Responsive overflow checks 320–1440px (`tests/e2e/responsive.spec.ts`)
- Keyboard: reach convert/choose controls on tool page (E2E)

## Privacy verification

- Network idle during local conversion: no POST of file body (Playwright `route` or HAR assertion)
- `tests/e2e/privacy-network.spec.ts`: no large `%PDF` POST bodies during merge; guest tools usable
- File inspector rejects MIME/extension spoofing (unit)

## Promotion gate

Tool moves to SUPPORTED only when:

- [ ] Unit tests pass for tool
- [ ] E2E happy path pass
- [ ] Limitations documented on page
- [ ] SEO metadata present
- [ ] SEO unit tests pass (`pnpm --filter @udc/web test`)

## CI (target)

```yaml
pnpm install --frozen-lockfile
pnpm typecheck   # build:packages, then tsc --noEmit everywhere
pnpm lint
pnpm test
pnpm --filter @udc/web build   # build:packages + next build
# e2e job (fresh checkout):
pnpm install --frozen-lockfile
pnpm test:e2e    # prepare:e2e (build:packages) → Playwright → next dev; no Supabase secrets in env
```
