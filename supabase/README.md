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

## RLS summary

| Table | Access |
|-------|--------|
| profiles | `auth.uid() = user_id` |
| user_preferences | same |
| favorite_tools | same |
| conversion_events | select/insert/delete own rows only |
