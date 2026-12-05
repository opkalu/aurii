-- Phase 2: Core Identity, Settings, Rate Limits, and Avatar Storage
-- Note: Applied only to a clean AURI Supabase project after owner review.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Shared triggers & helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Crockford Base32 (excludes I, L, O, U to avoid visual ambiguity)
create or replace function public.generate_auri_id()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  alphabet constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  raw_bytes bytea;
  code text;
  i integer;
  candidate text;
begin
  loop
    raw_bytes := extensions.gen_random_bytes(8);
    code := '';
    for i in 0..7 loop
      code := code || substr(alphabet, (get_byte(raw_bytes, i) % 32) + 1, 1);
    end loop;
    candidate := 'AURI-' || substr(code, 1, 4) || '-' || substr(code, 5, 4);
    exit when not exists (
      select 1 from public.profiles p where p.auri_id = candidate
    );
  end loop;
  return candidate;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  auri_id text not null unique
    check (auri_id ~ '^AURI-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$'),
  username text
    check (
      username is null
      or (
        char_length(username) between 3 and 20
        and username ~ '^[a-z0-9_]+$'
        and lower(username) not in (
          'admin', 'administrator', 'auri', 'nyri', 'support', 'help',
          'system', 'root', 'moderator', 'mod', 'staff', 'api', 'auth',
          'null', 'undefined', 'me', 'profile', 'settings', 'home',
          'companion', 'everyday', 'play', 'official'
        )
      )
    ),
  display_name text not null default ''
    check (char_length(display_name) <= 60),
  avatar_id text
    check (
      avatar_id is null
      or avatar_id in (
        'moss-sprout', 'hearth-lantern', 'river-pebble', 'pine-cone',
        'night-owl', 'field-fox', 'teacup-steam', 'crescent-hill',
        'pressed-fern', 'compass-rose', 'acorn-cap', 'nyri-badge'
      )
    ),
  avatar_url text
    check (avatar_url is null or char_length(avatar_url) <= 512),
  visibility text not null default 'private'
    check (visibility in ('public', 'friends', 'private')),
  allow_auri_id_lookup boolean not null default true,
  username_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_username_lower_uidx
  on public.profiles (lower(username))
  where username is not null;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.protect_profile_immutable_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.auri_id is distinct from old.auri_id then
    raise exception 'auri_id is immutable';
  end if;
  -- Direct client updates cannot bypass update_username() RPC validation/rate-limiting
  if current_user in ('authenticated', 'anon')
     and new.username is distinct from old.username then
    raise exception 'username must be updated via update_username()';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_columns
  before update on public.profiles
  for each row execute function public.protect_profile_immutable_columns();

create table public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  timezone text not null default 'UTC'
    check (char_length(timezone) between 1 and 64),
  week_start smallint not null default 1
    check (week_start between 0 and 6),
  sound_enabled boolean not null default true,
  reduced_motion_override text not null default 'system'
    check (reduced_motion_override in ('system', 'reduce', 'allow')),
  notifications_enabled boolean not null default false,
  home_layout jsonb not null default '{"order":["rituals","tasks","focus","memories","games"],"hidden":[]}'::jsonb
    check (
      jsonb_typeof(home_layout) = 'object'
      and jsonb_typeof(home_layout->'order') = 'array'
      and jsonb_typeof(home_layout->'hidden') = 'array'
    ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

create table public.rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (char_length(action) between 1 and 64),
  window_start timestamptz not null,
  count integer not null default 1 check (count >= 0),
  primary key (user_id, action, window_start)
);

-- ---------------------------------------------------------------------------
-- 3. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.rate_limits enable row level security;

-- Profiles: strict owner read & update (inserts via auth trigger; deletes via account deletion cascade)
create policy profiles_select_own
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy profiles_update_own
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Settings: strict owner select/insert/update
create policy user_settings_select_own
  on public.user_settings for select
  to authenticated
  using (user_id = auth.uid());

create policy user_settings_insert_own
  on public.user_settings for insert
  to authenticated
  with check (user_id = auth.uid());

create policy user_settings_update_own
  on public.user_settings for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- rate_limits: zero direct client policies

-- ---------------------------------------------------------------------------
-- 4. Auth signup trigger & privileged RPCs
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tz text;
begin
  v_tz := coalesce(nullif(trim(new.raw_user_meta_data->>'timezone'), ''), 'UTC');
  if char_length(v_tz) > 64 then
    v_tz := 'UTC';
  end if;

  insert into public.profiles (id, auri_id, display_name, avatar_id)
  values (
    new.id,
    public.generate_auri_id(),
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), ''), 60),
    'moss-sprout'
  )
  on conflict (id) do nothing;

  insert into public.user_settings (user_id, timezone)
  values (new.id, v_tz)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.consume_rate_limit(
  p_action text,
  p_max_count integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_epoch bigint;
  v_window_start timestamptz;
  v_new_count integer;
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;
  if p_max_count <= 0 or p_window_seconds <= 0 then
    raise exception 'invalid rate limit parameters';
  end if;

  v_epoch := floor(extract(epoch from now()) / p_window_seconds)::bigint * p_window_seconds;
  v_window_start := to_timestamp(v_epoch);

  insert into public.rate_limits (user_id, action, window_start, count)
  values (v_uid, p_action, v_window_start, 1)
  on conflict (user_id, action, window_start)
  do update set count = public.rate_limits.count + 1
  returning count into v_new_count;

  return v_new_count <= p_max_count;
end;
$$;

create or replace function public.update_username(p_username text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_clean text;
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;

  v_clean := lower(trim(coalesce(p_username, '')));
  if char_length(v_clean) < 3 or char_length(v_clean) > 20 or v_clean !~ '^[a-z0-9_]+$' then
    raise exception 'username must be 3-20 lowercase letters, numbers, or underscores';
  end if;

  if v_clean in (
    'admin', 'administrator', 'auri', 'nyri', 'support', 'help',
    'system', 'root', 'moderator', 'mod', 'staff', 'api', 'auth',
    'null', 'undefined', 'me', 'profile', 'settings', 'home',
    'companion', 'everyday', 'play', 'official'
  ) then
    raise exception 'this username is reserved';
  end if;

  if exists (
    select 1 from public.profiles p
    where lower(p.username) = v_clean and p.id <> v_uid
  ) then
    raise exception 'username is already taken';
  end if;

  if exists (
    select 1 from public.profiles p
    where p.id = v_uid and p.username = v_clean
  ) then
    return v_clean;
  end if;

  if not public.consume_rate_limit('username_change', 3, 86400) then
    raise exception 'rate limit exceeded for username changes; try again tomorrow';
  end if;

  update public.profiles
  set username = v_clean,
      username_updated_at = now()
  where id = v_uid;

  return v_clean;
end;
$$;

create or replace function public.lookup_public_profile(p_query text)
returns table (
  auri_id text,
  username text,
  display_name text,
  avatar_id text,
  avatar_url text,
  visibility text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_q text := trim(coalesce(p_query, ''));
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;

  if v_q = '' then
    return;
  end if;

  if not public.consume_rate_limit('profile_lookup', 30, 60) then
    raise exception 'too many profile lookups; please wait a moment';
  end if;

  if upper(v_q) ~ '^AURI-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$' then
    return query
      select p.auri_id, p.username, p.display_name, p.avatar_id, p.avatar_url, p.visibility
      from public.profiles p
      where p.auri_id = upper(v_q)
        and p.allow_auri_id_lookup = true
        and p.visibility <> 'private'
      limit 1;
    return;
  end if;

  return query
    select p.auri_id, p.username, p.display_name, p.avatar_id, p.avatar_url, p.visibility
    from public.profiles p
    where lower(p.username) = lower(v_q)
      and p.visibility = 'public'
    limit 1;
end;
$$;

create or replace function public.export_my_data()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_profile jsonb;
  v_settings jsonb;
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;

  select to_jsonb(p) into v_profile
  from public.profiles p
  where p.id = v_uid;

  select to_jsonb(s) into v_settings
  from public.user_settings s
  where s.user_id = v_uid;

  return jsonb_build_object(
    'exported_at', now(),
    'profile', coalesce(v_profile, '{}'::jsonb),
    'settings', coalesce(v_settings, '{}'::jsonb)
  );
end;
$$;

grant execute on function public.update_username(text) to authenticated;
grant execute on function public.lookup_public_profile(text) to authenticated;
grant execute on function public.export_my_data() to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Storage bucket & owner-scoped RLS for avatars
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy avatars_public_read
  on storage.objects for select
  to public
  using (bucket_id = 'avatars');

create policy avatars_owner_insert
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy avatars_owner_update
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy avatars_owner_delete
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
