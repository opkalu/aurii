# AURI — Database Architecture

> **Verification Boundary:** All schema, trigger, RPC, storage, and RLS details below are **repository evidence** inspected from `supabase/migrations/`, `supabase/tests/`, `supabase/functions/`, and `src/integrations/supabase/database.types.ts`. **Live Postgres / remote Supabase database state could not be directly queried in this session**, so whether both migrations and the Edge Function are currently applied on the configured Supabase project is **unverified**.

## Schema Conventions
- Primary keys use `uuid` (`gen_random_uuid()`), except `profiles.id` (FK to `auth.users.id`) and `user_settings.user_id` (FK to `profiles.id`).
- Timestamps use `timestamptz` (`created_at`, `updated_at`), with `updated_at` maintained by `public.set_updated_at()` `BEFORE UPDATE` triggers.
- Calendar dates (`completed_on`, `entry_date`, `night_of`, `due_on`) use Postgres `date` representing the user's local calendar day in their configured IANA timezone.
- All user data cascades on delete from `auth.users` -> `public.profiles` -> user-owned tables so account deletion erases all private data.
- `SECURITY DEFINER` functions set `search_path = ''`, qualify all schema references (`public.*`, `extensions.*`), and validate `auth.uid()`.

---

## Implemented Migrations (Repository)

### 1. `supabase/migrations/0001_core_identity.sql`
Extensions: `pgcrypto`.

#### Tables
1. **`public.profiles`**
   - `id uuid primary key` -> `auth.users(id) on delete cascade`
   - `auri_id text not null unique` — format `^AURI-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$` (Crockford Base32, excludes `I, L, O, U`). Immutable via trigger.
   - `username text` — nullable; `3–20` chars `^[a-z0-9_]+$`; reserved word check (`admin`, `auri`, `nyri`, etc.); unique case-insensitive partial index `profiles_username_lower_uidx on (lower(username)) where username is not null`. Direct client updates blocked by trigger; must use `update_username()`.
   - `display_name text not null default ''` (`<= 60` chars)
   - `avatar_id text` — nullable; constrained to the 12 preset IDs (`moss-sprout`, `hearth-lantern`, `river-pebble`, `pine-cone`, `night-owl`, `field-fox`, `teacup-steam`, `crescent-hill`, `pressed-fern`, `compass-rose`, `acorn-cap`, `nyri-badge`).
   - `avatar_url text` (`<= 512` chars)
   - `visibility text not null default 'private'` (`'public' | 'friends' | 'private'`)
   - `allow_auri_id_lookup boolean not null default true`
   - `username_updated_at timestamptz`, `created_at timestamptz`, `updated_at timestamptz`

2. **`public.user_settings`**
   - `user_id uuid primary key` -> `public.profiles(id) on delete cascade`
   - `timezone text not null default 'UTC'` (`1..64` chars)
   - `week_start smallint not null default 1` (`0..6`)
   - `sound_enabled boolean not null default true`
   - `reduced_motion_override text not null default 'system'` (`'system' | 'reduce' | 'allow'`)
   - `notifications_enabled boolean not null default false`
   - `home_layout jsonb not null` — default `{"order":["rituals","tasks","focus","memories","games"],"hidden":[]}`, validated for `object` with `order` and `hidden` arrays.
   - `created_at timestamptz`, `updated_at timestamptz`

3. **`public.rate_limits`**
   - `user_id uuid not null` -> `auth.users(id) on delete cascade`
   - `action text not null` (`1..64` chars)
   - `window_start timestamptz not null`
   - `count integer not null default 1` (`>= 0`)
   - Primary key `(user_id, action, window_start)`

#### Triggers & Functions
- `public.set_updated_at()` — sets `new.updated_at := now()`.
- `public.generate_auri_id()` (`SECURITY DEFINER`) — generates collision-free Crockford Base32 `AURI-XXXX-XXXX` via `extensions.gen_random_bytes(8)`.
- `public.protect_profile_immutable_columns()` (`BEFORE UPDATE` on `profiles`) — blocks `auri_id` mutation for all roles, and blocks direct `username` mutation when `current_user in ('authenticated', 'anon')`.
- `public.handle_new_user()` (`SECURITY DEFINER`, trigger `on_auth_user_created` after insert on `auth.users`) — inserts `profiles` (`moss-sprout` default avatar, optional `display_name` metadata) and `user_settings` (optional `timezone` metadata, default `'UTC'`).
- `public.consume_rate_limit(p_action, p_max_count, p_window_seconds)` (`SECURITY DEFINER`) — fixed-window upsert counter in `public.rate_limits`.
- `public.update_username(p_username)` (`SECURITY DEFINER`, granted to `authenticated`) — normalizes/validates username, checks reserved list & uniqueness, enforces rate limit (`3` changes per `86400s`), updates `username` and `username_updated_at`.
- `public.lookup_public_profile(p_query)` (`SECURITY DEFINER`, granted to `authenticated`) — rate-limited (`30` per `60s`); matches `AURI-XXXX-XXXX` when `allow_auri_id_lookup = true` and `visibility <> 'private'`, or matches `lower(username)` when `visibility = 'public'`.
- `public.export_my_data()` (`SECURITY DEFINER`, granted to `authenticated`) — returns `jsonb` of user's profile and settings (extended in `0002`).

#### RLS Policies (`0001`)
- `profiles`: RLS enabled; `profiles_select_own`, `profiles_update_own` (`id = auth.uid()`). No direct insert/delete policies.
- `user_settings`: RLS enabled; `user_settings_select_own`, `user_settings_insert_own`, `user_settings_update_own` (`user_id = auth.uid()`).
- `rate_limits`: RLS enabled; zero direct client policies (only `SECURITY DEFINER` RPCs access it).

#### Storage (`avatars` bucket)
- Public read bucket (`2 MB` file size limit, MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/avif`).
- `storage.objects` policies: public select for `bucket_id = 'avatars'`; owner-only insert/update/delete where `(storage.foldername(name))[1] = auth.uid()::text`.

---

### 2. `supabase/migrations/0002_everyday.sql`
All tables reference `public.profiles(id) on delete cascade` and enable strict owner-only CRUD RLS (`user_id = auth.uid()`).

1. **`public.rituals`** — `id`, `user_id`, `title` (`1..80`), `notes` (`<=240`), `cadence` (`daily | weekdays | weekends | custom`), `days_of_week smallint[]` (non-empty subset of `0..6`), `time_of_day` (`morning | afternoon | evening | anytime`), `archived`, `sort_order`, timestamps. Index: `rituals_user_active_idx`.
2. **`public.ritual_completions`** — `id`, `user_id`, `ritual_id` (FK `rituals` cascade), `completed_on date`, `note` (`<=200`), `created_at`. Unique `(ritual_id, completed_on)`. RLS `INSERT`/`UPDATE` `with check` also verifies `ritual_id` belongs to `auth.uid()`. Index: `ritual_completions_user_date_idx`.
3. **`public.focus_sessions`** — `id`, `user_id`, `mode` (`focus | short_break | long_break | custom`), `label` (`<=80`), `planned_seconds` (`60..14400`), `actual_seconds` (`0..14400`), `soundscape` (`none | rain | forest | hearth | river`), `completed_on date`, `started_at`, `ended_at` (`ended_at >= started_at`), `completed`, `created_at`. Index: `focus_sessions_user_date_idx`.
4. **`public.journal_entries`** — `id`, `user_id`, `entry_date date`, `title` (`<=120`), `content` (`1..20000` trimmed non-empty), `mood` (`calm | grateful | reflective | heavy | energized | quiet | null`), `tags text[]` (`<=8`), timestamps. Index: `journal_entries_user_date_idx`.
5. **`public.sleep_logs`** — `id`, `user_id`, `night_of date`, `bedtime_at`, `wake_at` (`wake_at > bedtime_at`), `duration_minutes` (`1..1440`), `quality smallint` (`1..5`), `rested_feeling` (`rested | steady | groggy | restless`), `notes` (`<=500`), timestamps. Unique `(user_id, night_of)`. Index: `sleep_logs_user_night_idx`.
6. **`public.tasks`** — `id`, `user_id`, `title` (`1..120`), `notes` (`<=500`), `due_on date`, `recurrence` (`none | daily | weekdays | weekly`), `priority` (`low | normal | high`), `completed`, `completed_on date`, `completed_at`, timestamps. Index: `tasks_user_due_idx`.
7. **`export_my_data()` update:** Extended to return `everyday` object containing `rituals`, `ritual_completions`, `focus_sessions`, `journal_entries`, `sleep_logs`, and `tasks`.

---

## Edge Functions
- **`supabase/functions/delete-account/index.ts`**:
  - Accepts `POST` with `Authorization` header.
  - Verifies JWT via anon client `auth.getUser()`.
  - Uses `SUPABASE_SERVICE_ROLE_KEY` admin client to list & remove objects in `avatars/<user.id>/` and call `auth.admin.deleteUser(user.id)` (cascading all `public.*` data).
  - Note: CORS currently uses `'Access-Control-Allow-Origin': '*'`.

## Realtime Subscriptions
- **None implemented** (planned for Phase 6 multiplayer card games).

## SQL Verification Tests (Repository)
- `tests/rls-migration-check.test.ts` (runs in Vitest): parses every migration file in `supabase/migrations/` to verify every `public.*` table enables RLS, every `SECURITY DEFINER` function sets `search_path = ''`, and no `using (true)` policy exists.
- `supabase/tests/0001_core_identity_rls.sql` & `supabase/tests/0002_everyday_rls.sql`: Rolled-back SQL test suites verifying cross-user isolation, triggers, and unique constraints against Postgres (not yet executed against live Postgres in this environment).

## Planned Schema (Phases 4–6, Not Implemented)
Documented in `docs/DATABASE.md`:
- Companion: `companion_forms`, `accessories`, `sanctuary_environments`, `sanctuary_items`, `memory_definitions`, `companion_states`, `user_accessories`, `user_sanctuaries`, `user_sanctuary_items`, `user_memories`.
- Play: `game_results`, `saved_games`, `uno_rooms`, `uno_room_players`, `uno_games`, `uno_hands`, `uno_decks` (zero client access on `uno_decks`).
- Economy & Progression: `currency_balances`, `currency_transactions`, `reward_rules`, `achievements`, `user_achievements`.
