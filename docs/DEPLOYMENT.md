# Deployment

## Hosting recommendation (free-first)

| Platform | Next.js 15 App Router | pnpm monorepo | Security headers (`next.config`) | Edge/serverless API | Free tier notes |
|----------|----------------------|---------------|----------------------------------|---------------------|-----------------|
| **Vercel** | Native | Yes — set Root Directory `apps/web`, install/build from repo root (`vercel.json`) | Supported | `/api/health`, `/api/telemetry` | Hobby: bandwidth/build limits; best fit for this stack |
| Cloudflare Pages | Via `@cloudflare/next-on-pages` or Workers — extra adapter work | Possible with custom build | Must verify CSP/pdf.js workers | Workers limits | Good CDN; more setup for pdf.js + Next 15 |
| Netlify | Next runtime supported | Monorepo base dir + `pnpm` | Supported | Functions | Similar to Vercel; less default Next integration than Vercel |

**Primary recommendation: Vercel** with:

- **Root Directory:** `apps/web`
- **Install:** `cd ../.. && pnpm install --frozen-lockfile` (see `apps/web/vercel.json`)
- **Build:** `cd ../.. && pnpm --filter @udc/web build`
- **Node:** 22.13+ (matches `engines` and pnpm 11.2.2)

Rationale: standard Next 15 deployment, no Office WASM requirement, security headers unchanged, Supabase client-only + small API routes, generous free tier for a client-heavy converter site.

Office/WASM is **not** part of this deploy profile.

## Environment variables

Template: `apps/web/.env.production.example` (committed). Copy values into the host UI — **never commit secrets**.

| Variable | Where | Required | Description |
|----------|-------|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | Vercel / host | **Production** | HTTPS origin, no trailing slash — sitemap, canonical, OG |
| `UDC_ENABLE_HSTS` | Vercel / host | After HTTPS live | `true` + HTTPS site URL → HSTS header |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel / host | Optional | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Vercel / host | Optional | Publishable key (`sb_publishable_…`) for browser auth |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel / host | Optional | **Legacy fallback** if publishable key is not set |
| `NEXT_PUBLIC_TELEMETRY_ENABLED` | Vercel / host | No | Privacy-safe events → `/api/telemetry` (host logs) |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | Vercel / host | No | Alias — also enables conversion telemetry |
| `APP_ORIGIN` | **Supabase secrets** | With accounts + delete-account | `supabase secrets set APP_ORIGIN=https://…` for Edge Function CORS |
| `SUPABASE_SERVICE_ROLE_KEY` / secret keys | Supabase Edge only | Server | Never `NEXT_PUBLIC_`, never in repo |

Guest conversions work with no Supabase variables. Apply `supabase/migrations/*` before enabling accounts.

### Account deletion (production)

1. Client deletes public rows (RLS).
2. Edge Function (service role) deletes `auth.users` — requires `APP_ORIGIN` matching live site.

## Build commands (reproducible)

```bash
pnpm install --frozen-lockfile
pnpm --filter @udc/web build
```

Output: `apps/web/.next`. Local full gate: `pnpm typecheck && pnpm lint && pnpm test && pnpm --filter @udc/web build`.

## Deployment readiness checks

- 24 SUPPORTED tools routed; no Office experimental pages (`readiness.test.ts`)
- `.env*` secrets gitignored; only `*.example` committed
- `sitemap.xml` / `robots.txt` use `NEXT_PUBLIC_SITE_URL` when set
- Security headers + CSP from `apps/web/next.config.ts` (pdf.js workers, Supabase connect-src)

## Observability (privacy-conscious, no paid APM)

| Signal | Mechanism |
|--------|-----------|
| Availability | `GET /api/health` — JSON `{ status: "ok" }` (uptime monitors, free cron) |
| Conversions | Optional telemetry: success/failure categories, tool id, format buckets — no filenames |
| Client errors | Error boundary + `window.error` / unhandled rejection → `/api/telemetry` (type + surface only) |
| Web Vitals | `next/web-vitals` → telemetry when enabled |
| Auth failures | Sign-in/up failure **codes only** (no email/password) |
| Storage | Host function logs (e.g. Vercel) — no document content |

Enable with `NEXT_PUBLIC_TELEMETRY_ENABLED=true` (or `NEXT_PUBLIC_ANALYTICS_ENABLED=true` for conversions). Default **off**.

## Production smoke plan (repeatable)

Use synthetic files only on the **live** URL after deploy.

1. **Health:** `GET /api/health` → 200, `status: ok`
2. **Homepage:** value prop, no console critical errors
3. **PDF:** `/merge-pdf`, `/pdf-to-jpg` — upload `tests/e2e/fixtures/one-page.pdf`, download blob
4. **Image:** `/compress-image` or `/png-to-webp` — sample.png, download
5. **Text:** `/txt-to-pdf` — sample.txt
6. **Guest:** tool works without sign-in modal blocking
7. **Account (if configured):** sign-up/in, favorites, preferences, history (metadata only), export JSON
8. **Delete account:** disposable test user only — full delete + cascade (manual)
9. **Mobile:** 375px width — no horizontal scroll on homepage + one tool
10. **SEO:** `/sitemap.xml` lists 24 tools + `/` + `/privacy`; `/robots.txt` disallows `/account`
11. **Canonical:** view-source on tool page — canonical matches `NEXT_PUBLIC_SITE_URL`
12. **Headers:** CSP, `X-Frame-Options`, HSTS when enabled

## CI / release gate

GitHub Actions: `.github/workflows/ci.yml`

- Job `verify`: typecheck, lint, test, deps:arch, deps:circular, production build
- Job `e2e`: Playwright 57 tests (no production Supabase credentials)

## Pre-deploy checklist

See `docs/PRODUCTION_LAUNCH_CHECKLIST.md`.

## Security headers

See `docs/PRODUCTION_HARDENING.md`.

## Authorization stop

Do **not** deploy to production or configure DNS without explicit approval. When ready:

1. Connect repo to Vercel (or chosen host)
2. Set env vars from template
3. Preview deploy → run smoke plan
4. Set `APP_ORIGIN` on Supabase
5. Production promote after checklist complete

## Post-launch (manual)

- Google Search Console / Bing Webmaster — submit sitemap (see `docs/SEO_PLAN.md`)
- Optional external uptime on `/api/health`
