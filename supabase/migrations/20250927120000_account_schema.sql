-- Optional accounts: profiles, preferences, favorites, metadata-only history.
-- Apply with Supabase CLI when a project exists. RLS required before production.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  preferred_language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  default_image_format text check (
    default_image_format is null
    or default_image_format in ('auto', 'jpeg', 'png', 'webp')
  ),
  default_image_quality real check (
    default_image_quality is null
    or (default_image_quality > 0 and default_image_quality <= 1)
  ),
  preserve_aspect_ratio boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.favorite_tools (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tool_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, tool_id)
);

create table if not exists public.conversion_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  tool_id text not null,
  input_format text not null,
  output_format text not null,
  size_bucket text not null,
  page_count_bucket text,
  duration_ms integer not null check (duration_ms >= 0),
  success boolean not null,
  engine text,
  created_at timestamptz not null default now()
);

create index if not exists conversion_events_user_created_idx
  on public.conversion_events (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.favorite_tools enable row level security;
alter table public.conversion_events enable row level security;

-- profiles
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = user_id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = user_id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = user_id);

-- user_preferences
create policy "prefs_select_own"
  on public.user_preferences for select
  using (auth.uid() = user_id);

create policy "prefs_insert_own"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

create policy "prefs_update_own"
  on public.user_preferences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "prefs_delete_own"
  on public.user_preferences for delete
  using (auth.uid() = user_id);

-- favorite_tools
create policy "favorites_select_own"
  on public.favorite_tools for select
  using (auth.uid() = user_id);

create policy "favorites_insert_own"
  on public.favorite_tools for insert
  with check (auth.uid() = user_id);

create policy "favorites_delete_own"
  on public.favorite_tools for delete
  using (auth.uid() = user_id);

-- conversion_events (authenticated users only; user_id must match JWT)
create policy "events_select_own"
  on public.conversion_events for select
  using (auth.uid() = user_id);

create policy "events_insert_own"
  on public.conversion_events for insert
  with check (auth.uid() = user_id and user_id is not null);

create policy "events_delete_own"
  on public.conversion_events for delete
  using (auth.uid() = user_id);

comment on table public.conversion_events is
  'Metadata only — no filenames, content, or document-derived PII.';
