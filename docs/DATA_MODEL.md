# Data model (optional accounts)

Guest users have **no server-side profile**. Supported conversions do not require login.

## Tables (Supabase `public`)

| Table | Purpose |
|-------|---------|
| `profiles` | `user_id`, optional `display_name`, `preferred_language`, timestamps |
| `user_preferences` | Image defaults: format, quality, `preserve_aspect_ratio` |
| `favorite_tools` | `user_id` + `tool_id` (supported tool ids only) |
| `conversion_events` | Metadata-only history; `user_id` set only for signed-in users |

## `conversion_events` fields

Allowed: `tool_id`, `input_format`, `output_format`, `size_bucket`, `page_count_bucket`, `duration_ms`, `success`, `engine`, `created_at`.

Forbidden in application code (enforced in `@udc/account-core`): filenames, paths, hashes, passwords, document text, titles/authors extracted from files, blobs.

## RLS

All tables: users may read/write only rows where `auth.uid() = user_id`. Inserts must set `user_id` from the session — never from client-supplied arbitrary UUIDs without JWT validation (Supabase client enforces JWT).

## Deletion

Client can delete rows in `public` tables for the signed-in user. Removing `auth.users` requires a **server** Edge Function with `SUPABASE_SERVICE_ROLE_KEY` (never in the browser).

## Export

JSON bundle: profile, preferences, favorites, conversion_events — no documents.
