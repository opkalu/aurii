-- SQL RLS & Constraint Verification Suite for 0002_everyday.sql
-- Run against a test Postgres/Supabase instance inside a rolled-back transaction.

begin;

-- 1. Verify every public table still has RLS enabled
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

-- 2. Create two synthetic auth users
insert into auth.users (id, email)
values
  ('33333333-3333-4333-8333-333333333333', 'maya@example.test'),
  ('44444444-4444-4444-8444-444444444444', 'liam@example.test');

-- 3. Impersonate Maya and create Everyday records
set local role authenticated;
set local request.jwt.claims to '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}';

insert into public.rituals (id, user_id, title, cadence, time_of_day)
values ('aaaa1111-1111-4111-8111-111111111111', '33333333-3333-4333-8333-333333333333', 'Morning tea', 'daily', 'morning');

insert into public.ritual_completions (user_id, ritual_id, completed_on)
values ('33333333-3333-4333-8333-333333333333', 'aaaa1111-1111-4111-8111-111111111111', '2026-12-05');

insert into public.focus_sessions (user_id, mode, label, planned_seconds, actual_seconds, soundscape, completed_on, started_at, ended_at, completed)
values ('33333333-3333-4333-8333-333333333333', 'focus', 'Field notes', 1500, 1500, 'rain', '2026-12-05', now() - interval '25 minutes', now(), true);

insert into public.journal_entries (user_id, entry_date, title, content, mood, tags)
values ('33333333-3333-4333-8333-333333333333', '2026-12-05', 'Quiet dusk', 'Observed moss by the stream.', 'calm', array['outdoors']);

insert into public.sleep_logs (user_id, night_of, bedtime_at, wake_at, duration_minutes, quality, rested_feeling)
values ('33333333-3333-4333-8333-333333333333', '2026-12-05', now() - interval '8 hours', now(), 480, 4, 'rested');

insert into public.tasks (user_id, title, due_on, priority)
values ('33333333-3333-4333-8333-333333333333', 'Water fern', '2026-12-05', 'normal');

-- Duplicate completion on same ritual/day must fail
do $$
begin
  insert into public.ritual_completions (user_id, ritual_id, completed_on)
  values ('33333333-3333-4333-8333-333333333333', 'aaaa1111-1111-4111-8111-111111111111', '2026-12-05');
  raise exception 'Expected unique ritual completion per day violation';
exception when unique_violation then
  null;
end $$;

-- Duplicate sleep_log on same night must fail
do $$
begin
  insert into public.sleep_logs (user_id, night_of, bedtime_at, wake_at, duration_minutes, quality, rested_feeling)
  values ('33333333-3333-4333-8333-333333333333', '2026-12-05', now() - interval '7 hours', now(), 420, 3, 'steady');
  raise exception 'Expected unique sleep log per night violation';
exception when unique_violation then
  null;
end $$;

-- 4. Impersonate Liam and verify zero cross-user visibility or writes
set local request.jwt.claims to '{"sub":"44444444-4444-4444-8444-444444444444","role":"authenticated"}';

do $$
declare
  v_total integer;
begin
  select
    (select count(*) from public.rituals) +
    (select count(*) from public.ritual_completions) +
    (select count(*) from public.focus_sessions) +
    (select count(*) from public.journal_entries) +
    (select count(*) from public.sleep_logs) +
    (select count(*) from public.tasks)
  into v_total;

  if v_total <> 0 then
    raise exception 'RLS leak: Liam observed % Everyday rows belonging to Maya', v_total;
  end if;
end $$;

-- Liam cannot insert completion referencing Maya's ritual
do $$
begin
  insert into public.ritual_completions (user_id, ritual_id, completed_on)
  values ('44444444-4444-4444-8444-444444444444', 'aaaa1111-1111-4111-8111-111111111111', '2026-12-05');
  raise exception 'Expected RLS rejection on foreign ritual_id';
exception when insufficient_privilege then
  null;
end $$;

rollback;
