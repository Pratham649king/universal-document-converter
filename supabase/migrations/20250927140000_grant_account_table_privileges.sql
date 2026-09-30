-- Corrective migration: initial schema enabled RLS but did not grant table
-- privileges to the Supabase `authenticated` role. Without these GRANTs,
-- PostgREST returns "permission denied for table …" before RLS is evaluated.
-- anon is intentionally not granted access to account tables.

grant usage on schema public to authenticated;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.user_preferences to authenticated;
grant select, insert, update, delete on table public.favorite_tools to authenticated;
grant select, insert, update, delete on table public.conversion_events to authenticated;

-- Prevent implicit PUBLIC access (PostgreSQL default for new objects varies).
revoke all on table public.profiles from public;
revoke all on table public.user_preferences from public;
revoke all on table public.favorite_tools from public;
revoke all on table public.conversion_events from public;
