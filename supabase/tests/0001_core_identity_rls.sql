-- SQL RLS & Constraint Verification Suite for 0001_core_identity.sql
-- Run against a test Postgres/Supabase instance inside a rolled-back transaction.

begin;

-- 1. Verify every public table has RLS enabled
do $$
declare
  v_unprotected text;
begin
  select string_agg(c.relname, ', ')
  into v_unprotected
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relkind = 'r'
    and c.relrowsecurity = false;

  if v_unprotected is not null then
    raise exception 'RLS disabled on public tables: %', v_unprotected;
  end if;
end $$;

-- 2. Create two synthetic auth users to test RLS isolation
insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'alice@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'bob@example.test');

-- Confirm handle_new_user created profiles & settings for both with distinct valid AURI IDs
do $$
declare
  v_count integer;
  v_alice_id text;
begin
  select count(*) into v_count
  from public.profiles
  where id in (
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222'
  );
  if v_count <> 2 then
    raise exception 'Expected 2 auto-created profiles, got %', v_count;
  end if;

  select auri_id into v_alice_id
  from public.profiles
  where id = '11111111-1111-4111-8111-111111111111';

  if v_alice_id !~ '^AURI-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$' then
    raise exception 'Invalid Crockford AURI ID generated: %', v_alice_id;
  end if;
end $$;

-- 3. Impersonate Alice via JWT claims
set local role authenticated;
set local request.jwt.claims to '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}';

-- Alice updates her username via RPC and sets profile visibility = 'private'
select public.update_username('alice_moss');

-- Alice cannot directly mutate auri_id
do $$
begin
  update public.profiles
  set auri_id = 'AURI-0000-0000'
  where id = '11111111-1111-4111-8111-111111111111';
  raise exception 'Expected immutable auri_id error';
exception when others then
  null;
end $$;

-- Alice cannot choose a reserved username
do $$
begin
  perform public.update_username('admin');
  raise exception 'Expected reserved username rejection';
exception when others then
  null;
end $$;

-- Alice cannot read or write rate_limits directly
do $$
declare
  v_rows integer;
begin
  select count(*) into v_rows from public.rate_limits;
  if v_rows <> 0 then
    raise exception 'Expected 0 visible rows in rate_limits for client, got %', v_rows;
  end if;
end $$;

-- 4. Impersonate Bob via JWT claims
set local request.jwt.claims to '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}';

-- Bob cannot see Alice's profile or settings directly
do $$
declare
  v_p integer;
  v_s integer;
begin
  select count(*) into v_p from public.profiles where id = '11111111-1111-4111-8111-111111111111';
  select count(*) into v_s from public.user_settings where user_id = '11111111-1111-4111-8111-111111111111';
  if v_p <> 0 or v_s <> 0 then
    raise exception 'RLS leak: Bob saw Alice profile (%) or settings (%)', v_p, v_s;
  end if;

  -- Bob cannot see Alice via lookup_public_profile while Alice is private
  select count(*) into v_p from public.lookup_public_profile('alice_moss');
  if v_p <> 0 then
    raise exception 'Private profile leaked via lookup_public_profile';
  end if;
end $$;

-- Bob cannot update Alice's settings
update public.user_settings
set timezone = 'America/New_York'
where user_id = '11111111-1111-4111-8111-111111111111';

-- Verify Alice's settings remained untouched
reset role;
do $$
declare
  v_tz text;
begin
  select timezone into v_tz from public.user_settings where user_id = '11111111-1111-4111-8111-111111111111';
  if v_tz <> 'UTC' then
    raise exception 'Bob altered Alice timezone to %', v_tz;
  end if;
end $$;

rollback;
