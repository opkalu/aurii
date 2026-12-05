# AURI — Database Plan

## Conventions
- UUID primary keys (`gen_random_uuid()`), UTC `timestamptz` timestamps (`created_at`, `updated_at` maintained by `set_updated_at()` trigger).
- Local calendar dates (`completed_on`, `night_of`) computed in the user's IANA timezone at action time and stored as `date` columns.
- Deliberate `on delete cascade` from `auth.users` / `profiles` so account deletion removes all private user data.
- Check constraints for enums, ranges, and non-negative balances; unique constraints for single-per-day/single-per-user invariants.
- All schema changes live in `supabase/migrations/`.

## Implemented Migrations
### `0001_core_identity.sql` (Phase 2)
- **`public.profiles`**: `id` (PK FK `auth.users` cascade), `auri_id` (unique, immutable via `BEFORE UPDATE` trigger, generated via Crockford Base32 `generate_auri_id()`), `username` (`3–20` `[a-z0-9_]`, lowercase unique index, reserved-word check, updated only via rate-limited `update_username()` RPC), `display_name`, `avatar_id`, `avatar_url`, `visibility` (`public` / `friends` / `private`), `allow_auri_id_lookup`.
- **`public.user_settings`**: `user_id` (PK FK `profiles` cascade), `timezone`, `week_start` (`0–6`, default `1` Monday), `sound_enabled`, `reduced_motion_override`, `notifications_enabled`, `home_layout` (validated JSONB).
- **`public.rate_limits`**: per-user action window counters (`consume_rate_limit()`), RLS enabled with zero direct client policies.
- **RPCs & Triggers**: `handle_new_user()`, `update_username(text)`, `lookup_public_profile(text)`, `export_my_data()`.
- **Storage**: `avatars` bucket (2 MB limit, PNG/JPEG/WebP/AVIF) with folder-scoped owner RLS (`(storage.foldername(name))[1] = auth.uid()::text`).

### `0002_everyday.sql` (Phase 3)
- **`public.rituals`**: `id`, `user_id` (FK `profiles` cascade), `title`, `notes`, `cadence` (`daily` / `weekdays` / `weekends` / `custom`), `days_of_week` (`smallint[]` 0–6), `time_of_day` (`morning` / `afternoon` / `evening` / `anytime`), `archived`, `sort_order`.
- **`public.ritual_completions`**: `id`, `user_id`, `ritual_id` (FK `rituals` cascade), `completed_on` (local `date`), `note`, unique `(ritual_id, completed_on)`.
- **`public.focus_sessions`**: `id`, `user_id`, `mode` (`focus` / `short_break` / `long_break` / `custom`), `label`, `planned_seconds`, `actual_seconds`, `soundscape`, `completed_on`, `started_at`, `ended_at`, `completed`.
- **`public.journal_entries`**: `id`, `user_id`, `entry_date` (local `date`), `title`, `content`, `mood`, `tags` (`text[]`, max 8).
- **`public.sleep_logs`**: `id`, `user_id`, `night_of` (local `date`), `bedtime_at`, `wake_at`, `duration_minutes`, `quality` (`1–5`), `rested_feeling`, `notes`, unique `(user_id, night_of)`.
- **`public.tasks`**: `id`, `user_id`, `title`, `notes`, `due_on`, `recurrence` (`none` / `daily` / `weekdays` / `weekly`), `priority` (`low` / `normal` / `high`), `completed`, `completed_on`, `completed_at`.
- **RLS & Export**: Strict owner-only CRUD (`user_id = auth.uid()`) on all six Everyday tables (`ritual_completions` also checks `ritual_id` ownership); `export_my_data()` updated to include all Everyday records.

## Planned Entities & RLS Approach (Phases 4–6)
| Domain | Tables | RLS Model |
|---|---|---|
| Companion | `companion_forms`, `accessories`, `sanctuary_environments`, `sanctuary_items`, `memory_definitions` | Authenticated read-only definitions |
| Companion (User) | `companion_states`, `user_accessories`, `user_sanctuaries`, `user_sanctuary_items`, `user_memories` | Owner-only read; unlocks/memories written server-side only |
| Everyday | `rituals`, `ritual_completions`, `focus_sessions`, `journal_entries`, `sleep_logs`, `tasks` | Strict owner-only CRUD (`user_id = auth.uid()`) |
| Play | `game_results`, `saved_games`, `uno_rooms`, `uno_room_players`, `uno_games`, `uno_hands`, `uno_decks` | `uno_games` room-member read; `uno_hands` owner-only read; `uno_decks` zero client access; mutations via Edge Function / `SECURITY DEFINER` RPC |
| Economy | `currency_balances`, `currency_transactions`, `reward_rules` | Owner-only read on balance/ledger; zero direct client writes; all grants/spends via idempotent server RPC |
| Progression | `achievements`, `user_achievements` | Authenticated read on definitions; owner-only read on progress; server-triggered updates |
