-- Phase 3: Everyday Pillar (Rituals, Focus, Journal, Sleep, Tasks)
-- Strict owner-only RLS (user_id = auth.uid()) with deliberate cascade deletes.

-- ---------------------------------------------------------------------------
-- 1. Rituals & Completions
-- ---------------------------------------------------------------------------

create table public.rituals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null
    check (char_length(trim(title)) between 1 and 80),
  notes text not null default ''
    check (char_length(notes) <= 240),
  cadence text not null default 'daily'
    check (cadence in ('daily', 'weekdays', 'weekends', 'custom')),
  days_of_week smallint[] not null default '{0,1,2,3,4,5,6}'
    check (
      coalesce(array_length(days_of_week, 1), 0) between 1 and 7
      and days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]
    ),
  time_of_day text not null default 'anytime'
    check (time_of_day in ('morning', 'afternoon', 'evening', 'anytime')),
  archived boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index rituals_user_active_idx
  on public.rituals (user_id, archived, sort_order, created_at);

create trigger rituals_set_updated_at
  before update on public.rituals
  for each row execute function public.set_updated_at();

create table public.ritual_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  ritual_id uuid not null references public.rituals(id) on delete cascade,
  completed_on date not null,
  note text not null default ''
    check (char_length(note) <= 200),
  created_at timestamptz not null default now(),
  constraint ritual_completions_unique_day unique (ritual_id, completed_on)
);

create index ritual_completions_user_date_idx
  on public.ritual_completions (user_id, completed_on desc);

-- ---------------------------------------------------------------------------
-- 2. Focus Sessions
-- ---------------------------------------------------------------------------

create table public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null default 'focus'
    check (mode in ('focus', 'short_break', 'long_break', 'custom')),
  label text not null default ''
    check (char_length(label) <= 80),
  planned_seconds integer not null
    check (planned_seconds between 60 and 14400),
  actual_seconds integer not null
    check (actual_seconds between 0 and 14400),
  soundscape text not null default 'none'
    check (soundscape in ('none', 'rain', 'forest', 'hearth', 'river')),
  completed_on date not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  completed boolean not null default true,
  created_at timestamptz not null default now(),
  constraint focus_sessions_time_order check (ended_at >= started_at)
);

create index focus_sessions_user_date_idx
  on public.focus_sessions (user_id, completed_on desc, started_at desc);

-- ---------------------------------------------------------------------------
-- 3. Journal Entries
-- ---------------------------------------------------------------------------

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  entry_date date not null,
  title text not null default ''
    check (char_length(title) <= 120),
  content text not null
    check (char_length(trim(content)) between 1 and 20000),
  mood text
    check (
      mood is null
      or mood in ('calm', 'grateful', 'reflective', 'heavy', 'energized', 'quiet')
    ),
  tags text[] not null default '{}'
    check (coalesce(array_length(tags, 1), 0) <= 8),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index journal_entries_user_date_idx
  on public.journal_entries (user_id, entry_date desc, created_at desc);

create trigger journal_entries_set_updated_at
  before update on public.journal_entries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Sleep Logs
-- ---------------------------------------------------------------------------

create table public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  night_of date not null,
  bedtime_at timestamptz not null,
  wake_at timestamptz not null,
  duration_minutes integer not null
    check (duration_minutes between 1 and 1440),
  quality smallint not null
    check (quality between 1 and 5),
  rested_feeling text not null default 'steady'
    check (rested_feeling in ('rested', 'steady', 'groggy', 'restless')),
  notes text not null default ''
    check (char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sleep_logs_wake_after_bed check (wake_at > bedtime_at),
  constraint sleep_logs_unique_night unique (user_id, night_of)
);

create index sleep_logs_user_night_idx
  on public.sleep_logs (user_id, night_of desc);

create trigger sleep_logs_set_updated_at
  before update on public.sleep_logs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Planner Tasks
-- ---------------------------------------------------------------------------

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null
    check (char_length(trim(title)) between 1 and 120),
  notes text not null default ''
    check (char_length(notes) <= 500),
  due_on date,
  recurrence text not null default 'none'
    check (recurrence in ('none', 'daily', 'weekdays', 'weekly')),
  priority text not null default 'normal'
    check (priority in ('low', 'normal', 'high')),
  completed boolean not null default false,
  completed_on date,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_user_due_idx
  on public.tasks (user_id, completed, due_on, created_at desc);

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Row Level Security (strict owner-only CRUD)
-- ---------------------------------------------------------------------------

alter table public.rituals enable row level security;
alter table public.ritual_completions enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.journal_entries enable row level security;
alter table public.sleep_logs enable row level security;
alter table public.tasks enable row level security;

-- rituals
create policy rituals_select_own
  on public.rituals for select to authenticated
  using (user_id = auth.uid());

create policy rituals_insert_own
  on public.rituals for insert to authenticated
  with check (user_id = auth.uid());

create policy rituals_update_own
  on public.rituals for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy rituals_delete_own
  on public.rituals for delete to authenticated
  using (user_id = auth.uid());

-- ritual_completions
create policy ritual_completions_select_own
  on public.ritual_completions for select to authenticated
  using (user_id = auth.uid());

create policy ritual_completions_insert_own
  on public.ritual_completions for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.rituals r
      where r.id = ritual_id and r.user_id = auth.uid()
    )
  );

create policy ritual_completions_update_own
  on public.ritual_completions for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.rituals r
      where r.id = ritual_id and r.user_id = auth.uid()
    )
  );

create policy ritual_completions_delete_own
  on public.ritual_completions for delete to authenticated
  using (user_id = auth.uid());

-- focus_sessions
create policy focus_sessions_select_own
  on public.focus_sessions for select to authenticated
  using (user_id = auth.uid());

create policy focus_sessions_insert_own
  on public.focus_sessions for insert to authenticated
  with check (user_id = auth.uid());

create policy focus_sessions_update_own
  on public.focus_sessions for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy focus_sessions_delete_own
  on public.focus_sessions for delete to authenticated
  using (user_id = auth.uid());

-- journal_entries
create policy journal_entries_select_own
  on public.journal_entries for select to authenticated
  using (user_id = auth.uid());

create policy journal_entries_insert_own
  on public.journal_entries for insert to authenticated
  with check (user_id = auth.uid());

create policy journal_entries_update_own
  on public.journal_entries for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy journal_entries_delete_own
  on public.journal_entries for delete to authenticated
  using (user_id = auth.uid());

-- sleep_logs
create policy sleep_logs_select_own
  on public.sleep_logs for select to authenticated
  using (user_id = auth.uid());

create policy sleep_logs_insert_own
  on public.sleep_logs for insert to authenticated
  with check (user_id = auth.uid());

create policy sleep_logs_update_own
  on public.sleep_logs for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy sleep_logs_delete_own
  on public.sleep_logs for delete to authenticated
  using (user_id = auth.uid());

-- tasks
create policy tasks_select_own
  on public.tasks for select to authenticated
  using (user_id = auth.uid());

create policy tasks_insert_own
  on public.tasks for insert to authenticated
  with check (user_id = auth.uid());

create policy tasks_update_own
  on public.tasks for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy tasks_delete_own
  on public.tasks for delete to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 7. Extend export_my_data() with Everyday data
-- ---------------------------------------------------------------------------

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
  v_rituals jsonb;
  v_ritual_completions jsonb;
  v_focus_sessions jsonb;
  v_journal_entries jsonb;
  v_sleep_logs jsonb;
  v_tasks jsonb;
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;

  select to_jsonb(p) into v_profile
  from public.profiles p where p.id = v_uid;

  select to_jsonb(s) into v_settings
  from public.user_settings s where s.user_id = v_uid;

  select coalesce(jsonb_agg(to_jsonb(r) order by r.sort_order, r.created_at), '[]'::jsonb)
  into v_rituals
  from public.rituals r where r.user_id = v_uid;

  select coalesce(jsonb_agg(to_jsonb(rc) order by rc.completed_on desc), '[]'::jsonb)
  into v_ritual_completions
  from public.ritual_completions rc where rc.user_id = v_uid;

  select coalesce(jsonb_agg(to_jsonb(fs) order by fs.started_at desc), '[]'::jsonb)
  into v_focus_sessions
  from public.focus_sessions fs where fs.user_id = v_uid;

  select coalesce(jsonb_agg(to_jsonb(je) order by je.entry_date desc, je.created_at desc), '[]'::jsonb)
  into v_journal_entries
  from public.journal_entries je where je.user_id = v_uid;

  select coalesce(jsonb_agg(to_jsonb(sl) order by sl.night_of desc), '[]'::jsonb)
  into v_sleep_logs
  from public.sleep_logs sl where sl.user_id = v_uid;

  select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc), '[]'::jsonb)
  into v_tasks
  from public.tasks t where t.user_id = v_uid;

  return jsonb_build_object(
    'exported_at', now(),
    'profile', coalesce(v_profile, '{}'::jsonb),
    'settings', coalesce(v_settings, '{}'::jsonb),
    'everyday', jsonb_build_object(
      'rituals', v_rituals,
      'ritual_completions', v_ritual_completions,
      'focus_sessions', v_focus_sessions,
      'journal_entries', v_journal_entries,
      'sleep_logs', v_sleep_logs,
      'tasks', v_tasks
    )
  );
end;
$$;
