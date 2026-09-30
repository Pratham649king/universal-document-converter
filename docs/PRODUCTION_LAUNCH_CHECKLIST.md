# Production launch checklist

Use after **you approve** deploy. Do not treat unchecked items as production-ready.

## Pre-flight (local / CI)

- [ ] `pnpm typecheck` PASS
- [ ] `pnpm lint` PASS
- [ ] `pnpm test` PASS
- [ ] `pnpm deps:arch` and `pnpm deps:circular` PASS
- [ ] `pnpm --filter @udc/web build` PASS
- [ ] `pnpm test:e2e` PASS (57 tests; Playwright Chromium installed)

## Hosting (Vercel recommended — see DEPLOYMENT.md)

- [ ] GitHub repo connected to Vercel project
- [ ] Root Directory: `apps/web`
- [ ] Node.js 22.13+ (GitHub CI and local dev; pnpm 11 requirement)
- [ ] Env vars from `apps/web/.env.production.example` set in Vercel (no secrets in git)
- [ ] Preview deploy succeeds; production deploy **held until approval**

## Supabase (if accounts enabled)

- [ ] Migrations applied on production project
- [ ] `APP_ORIGIN=https://<your-live-domain>` via `supabase secrets set`
- [ ] delete-account Edge Function deployed
- [ ] RLS live suite passed on staging/disposable users (optional repeat)

## Post-deploy smoke (production URL)

See **Production smoke plan** in `docs/DEPLOYMENT.md`.

- [ ] `/api/health` returns `{ "status": "ok" }`
- [ ] Homepage + one PDF + one image + txt-to-pdf convert/download
- [ ] Guest conversion without auth wall
- [ ] `/sitemap.xml` and `/robots.txt` use `NEXT_PUBLIC_SITE_URL`
- [ ] Canonical + CSP/HSTS headers on HTTPS
- [ ] Mobile spot-check (375px)
- [ ] Account: sign-up/in, favorites, preferences, history metadata, export JSON
- [ ] Account deletion on **disposable test user only**
- [ ] Search Console / Bing sitemap submit (manual)

## Observability

- [ ] Optional: `NEXT_PUBLIC_TELEMETRY_ENABLED=true` — verify `/api/telemetry` 202 in host logs (no PII)
- [ ] External uptime ping on `/api/health` (free cron/UptimeRobot/etc.)

## Stop — human approval

- [ ] Domain/DNS pointed only after preview sign-off
- [ ] No Office/WASM routes published
- [ ] Marketing claims match `docs/SUPPORTED_FORMATS.md`
