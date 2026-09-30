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
- Order: `checkout` → `setup-node` (cache pnpm) → `pnpm/action-setup@11.2.2` → `pnpm install --frozen-lockfile`
- Root `package.json` `engines.node`: `>=22.13`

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

2026-09-30 — CI Node 22.13 fix for pnpm 11
