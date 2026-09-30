# delete-account Edge Function

Deletes the **authenticated** user's `auth.users` row. Public account tables
cascade via `ON DELETE CASCADE` on `auth.users`.

## Admin API key (hosted — do not set `SUPABASE_*` secrets manually)

Supabase **reserves** environment names starting with `SUPABASE_`. On deploy,
the platform injects:

| Variable | Content |
|----------|---------|
| `SUPABASE_URL` | Project API URL |
| `SUPABASE_SECRET_KEYS` | JSON map of secret key **names** → `sb_secret_...` values |
| `SUPABASE_PUBLISHABLE_KEYS` | JSON map → `sb_publishable_...` values |
| `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` | Legacy JWT keys (optional fallback) |

This function reads the admin key via `keys.ts`:

1. `JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}")`
2. Key name: `SUPABASE_SECRET_KEY_NAME` if you set that custom secret, else `default` (per [Supabase migration guide](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys))
3. Legacy fallback: `SUPABASE_SERVICE_ROLE_KEY` only when `SUPABASE_SECRET_KEYS` is absent

**Do not** run `supabase secrets set SUPABASE_SERVICE_ROLE_KEY=...` — the CLI rejects reserved names.

Optional custom secrets (allowed names):

```bash
supabase secrets set APP_ORIGIN=https://your-production-site
# Only if your secret key is not named "default":
# supabase secrets set SUPABASE_SECRET_KEY_NAME=your-key-name
```

## Security model

| Rule | Implementation |
|------|----------------|
| Identity | `getUser(jwt)` only — no body/query `user_id` |
| Admin key | `SUPABASE_SECRET_KEYS` / legacy service role — **never** in browser |
| HTTP | `POST` deletes; `OPTIONS` for CORS; other methods → 405 |
| CORS | `localhost:3000`, `127.0.0.1:3000`, plus `APP_ORIGIN` |

## Deploy (manual)

```bash
supabase secrets set APP_ORIGIN=<https://your-production-site>
supabase functions deploy delete-account
```

Confirm in Dashboard → Edge Functions that `SUPABASE_SECRET_KEYS` is present after deploy.

## Web client

`POST {SUPABASE_URL}/functions/v1/delete-account`

- `Authorization: Bearer <user access_token>` (session JWT — not `sb_secret_`)
- `apikey: <sb_publishable_... or legacy anon key from Next.js env>`

No request body.
