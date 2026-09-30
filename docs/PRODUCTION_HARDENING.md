# Production Hardening (Step 10)

Engineering quality gate before deployment. Not a formal security certification or WCAG conformance audit.

## Security decisions

| Area | Decision |
|------|----------|
| File typing | Magic-byte detection required; **reject** extension/MIME mismatches (`type_mismatch`) before conversion |
| PDF header | `%PDF` prefix validated; malformed payloads fail with clear errors |
| Size limits | 200 MB inspector cap — device RAM is the practical limit (no daily quotas) |
| XSS | No user HTML rendering; JSON-LD embedded via `serializeJsonLd()` (`<` → `\u003c`) |
| Downloads | Engine-generated filenames only (no raw user paths in stored metadata) |
| Secrets | Web bundle audit: no `SUPABASE_SERVICE_ROLE` / `service_role` in `apps/web/src` |
| Local conversion | Document bytes stay in-browser; E2E asserts no large `%PDF` POST bodies |
| Account data | `conversion_events` sanitized in `@udc/account-core`; forbidden keys tested |
| Auth | RLS + anon key only in browser; account routes `noindex` + robots `Disallow: /account` |

## Security headers (`apps/web/next.config.ts`)

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (camera/mic/geo/payment/usb disabled)
- `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'`
- **Content-Security-Policy** (production):
  - `default-src 'self'`
  - `script-src 'self' 'unsafe-inline' 'unsafe-eval'` — **Next.js bootstrapping** and **pdfjs-dist** may require inline/eval; review if moving to nonce-based CSP
  - `worker-src 'self' blob:` — **pdf.js worker** (bundled same-origin + blob workers)
  - `img-src 'self' blob: data:` — canvas/image previews and downloads
  - `connect-src 'self' https://*.supabase.co wss://*.supabase.co` — optional auth only
  - No global **COOP/COEP** (would break pdf.js / canvas without Office WASM benefit)
- **HSTS**: sent only when `UDC_ENABLE_HSTS=true` **and** `NEXT_PUBLIC_SITE_URL` is `https://…`

## Performance observations

- Tool routes ~127 kB First Load JS; shared ~106 kB (production build snapshot).
- Conversion engines registered **lazily** in `convertForTool()` (pdf/image/text).
- No Office WASM on public tool pages.
- Object URLs revoked on reset/unmount in `converter-tool.tsx`.
- Low-risk a11y/UX changes only; no broad React memoization pass.

## Accessibility findings (fixed in Step 10)

- Global `:focus-visible` outlines
- File inputs labeled; choose buttons `aria-controls` file inputs
- Conversion progress `aria-label`; convert button `aria-busy`
- Download region `aria-live="polite"`
- Playwright **axe** smoke on homepage, tools, privacy, sign-in

Remaining (Step 11+ / manual): full keyboard path for drag-only affordances, `window.confirm` on history clear, comprehensive screen reader QA in production.

## Automated tests added

| Suite | Scope |
|-------|--------|
| `packages/file-inspector` | MIME/extension spoofing |
| `apps/web` vitest | JSON-LD escape, client secret grep |
| `tests/e2e/accessibility.spec.ts` | axe WCAG 2.x tags |
| `tests/e2e/responsive.spec.ts` | 320–1440px overflow |
| `tests/e2e/hardening-conversions.spec.ts` | PDF/image/text smoke + errors + blob cleanup |
| `tests/e2e/privacy-network.spec.ts` | No document upload POST |

## Remaining risks

- CSP uses `unsafe-inline` / `unsafe-eval` — tighten with nonces after deploy validation
- Encrypted PDFs depend on library error messages (no dedicated fixture in CI)
- axe does not cover every route or every interactive state
- Supabase configured locally may still receive small auth/metadata POSTs (not file bodies)
- Formal penetration test / WCAG certification not performed

## Observability (Step 11 — implemented)

- `GET /api/health` for uptime (no secrets)
- Optional `POST /api/telemetry` — validated, log-only on host; enable with `NEXT_PUBLIC_TELEMETRY_ENABLED`
- Client: Web Vitals, error boundary, auth failure codes, conversion categories via `@udc/analytics`
- No paid APM; no filenames/content/JWTs in telemetry

See `docs/DEPLOYMENT.md`.
