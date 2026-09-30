# PROJECT STATUS

Current Step: **Step 11 — Production deployment preparation** — complete at **approval gate** (not deployed)  
Overall Status: Steps 1–10 complete; Supabase/account + RLS verified

## Verified (Step 11 — local)

- Hosting documented (Vercel primary); `apps/web/vercel.json`
- Production env template: `apps/web/.env.production.example`
- Observability: `/api/health`, `/api/telemetry`, client Web Vitals + error boundary
- GitHub Actions CI (verify + E2E)
- Launch checklist: `docs/PRODUCTION_LAUNCH_CHECKLIST.md`
- Local gates PASS (typecheck, lint, test, deps, build, E2E 57/57)

## CI correction (2026-09-30)

- GitHub Actions `verify` + `e2e` use **Node.js 22.13** (pnpm 11.2.2 requires `>=22.13`)
- Order: `checkout` → `setup-node@22.13` → `pnpm/action-setup@11.2.2` (`run_install: false`) → `pnpm install --frozen-lockfile`
- Root `package.json` `engines.node`: `>=22.13`
- **pnpm build policy:** `pnpm-workspace.yaml` — `onlyBuiltDependencies` pins `esbuild@0.28.2`, `sharp@0.33.5`, `unrs-resolver@1.12.2`; `allowBuilds` sets each to `true` (fixes `ERR_PNPM_IGNORED_BUILDS` from placeholder values)
- **Typecheck on clean CI:** root **`build:packages`** then recursive typecheck — fixes missing `@udc/*` `dist/` types
- **E2E on clean CI:** root **`prepare:e2e`** (`build:packages`) before Playwright/`next dev`; e2e job clears `NEXT_PUBLIC_SUPABASE_*` (no production creds)
- **A11y:** account inline links use **`link-inline`** (default underline) for axe `link-in-text-block` on sign-in guest path

## Supabase (live)

- Account system operational; RLS 18/18; delete-account Edge Function deployed
- **`APP_ORIGIN`** + **`NEXT_PUBLIC_SITE_URL`** — set at deploy approval (not committed)

## Next — **requires your approval**

1. Connect repo to Vercel (or chosen host), set production env vars
2. Preview deploy → production smoke checklist
3. DNS / domain when ready
4. `supabase secrets set APP_ORIGIN=<production URL>`

Do **not** deploy publicly until you approve.

## Last Updated

2026-09-30 — account link-inline a11y (axe link-in-text-block)
