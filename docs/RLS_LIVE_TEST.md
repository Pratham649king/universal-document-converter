# Live RLS integration tests

Proves cross-user isolation using **only** the publishable/anon API key and ordinary
authenticated sessions. No service role or `sb_secret_*` in assertion code.

## Automated (recommended)

One command creates disposable users, runs the full suite, deletes users, and reports
PASS/FAIL. No manual User A / User B setup.

### One local configuration step

1. Copy `.env.rls-admin-test.local.example` → `.env.rls-admin-test.local` at repo root.
2. Set:
   - `SUPABASE_TEST_URL` — project URL
   - `SUPABASE_TEST_ANON_KEY` — publishable or legacy anon key (same as the web app)
   - `SUPABASE_TEST_ADMIN_SECRET_KEY` — `sb_secret_*` or legacy `service_role` JWT
3. Never commit `.env.rls-admin-test.local` (gitignored). Never paste secrets into chat.

The admin secret is read **only** by the Node harness (`run-rls-live-auto.ts`). It is not
loaded by `apps/web`, Vitest live tests, or any `NEXT_PUBLIC_*` variable.

### Run (Windows PowerShell)

```powershell
cd D:\universal-document-converter
pnpm test:rls-live:auto
```

Without `.env.rls-admin-test.local` (or missing keys), the command exits **before**
calling Supabase and prints configuration help (exit code 2).

### What the harness does

1. Creates two confirmed disposable Auth users (`udc-rls-test-<run>-a|b@…`) via Admin API.
2. Signs in with the **publishable** key only and runs 18 RLS assertions (`rls-live-runner.ts`).
3. In `finally`, deletes **only** the two user IDs created in this run (`ON DELETE CASCADE` on account tables).
4. Prints a safe summary (counts only — no passwords, JWTs, or secret keys).

Admin credentials are **never** used for RLS assertions.

## Manual (optional)

If you already maintain two throwaway users:

1. Copy `.env.rls-test.local.example` → `.env.rls-test.local`.
2. Fill URL, anon/publishable key, and both user emails/passwords.
3. Run:

```powershell
pnpm test:rls-live
```

Without `.env.rls-test.local`, the Vitest suite is **skipped** (not a failure).

## Safety

- Assertions use User A, User B, and anon clients with the publishable key only.
- Markers: `UDC_RLS_LIVE_TEST`, tool ids `rls-live-test-favorite*`.
- Manual mode `afterAll` removes User A test rows and signs out.
- Auto mode relies on Auth user deletion + cascade; no bulk delete by email pattern.

## What it proves

User A CRUD on own profile, preferences, favorites, and history; User B blocked from
User A rows; anon denied on all account tables. See `packages/account-core/src/rls-live-runner.ts`.
