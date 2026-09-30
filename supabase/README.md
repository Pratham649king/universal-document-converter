# Supabase (optional accounts)

Accounts are **optional**. The site works fully in guest mode without Supabase.

## Setup (when ready)

1. Create a Supabase project (not done in repo).
2. Copy `.env.example` → `.env.local` in `apps/web` with **anon** key only.
3. Run migrations: `supabase db push` or apply `migrations/*.sql` in the SQL editor.

## Security

- **Never** put `SUPABASE_SERVICE_ROLE_KEY` in the browser or `NEXT_PUBLIC_*` variables.
- Row Level Security policies in migrations enforce per-user access.
- Full `auth.users` deletion for self-service account removal requires a server Edge Function with the service role — see `docs/DEPLOYMENT.md`.

## RLS + privileges

RLS policies alone are not enough: the `authenticated` role needs explicit
`GRANT` on each account table (see `20250927140000_grant_account_table_privileges.sql`).
The `anon` role must **not** receive grants on account tables — guests use
conversion tools without touching these tables.

| Table | RLS | Role grants |
|-------|-----|-------------|
| profiles | `auth.uid() = user_id` | `authenticated` only |
| user_preferences | same | `authenticated` only |
| favorite_tools | same | `authenticated` only |
| conversion_events | select/insert/delete own | `authenticated` only |

## RLS isolation tests (optional)

Static audits run in `pnpm test`. **Live** two-user RLS:

- **Automated:** `.env.rls-admin-test.local` → `pnpm test:rls-live:auto` (creates/deletes disposable users).
- **Manual:** `.env.rls-test.local` → `pnpm test:rls-live`.

See `docs/RLS_LIVE_TEST.md`.
