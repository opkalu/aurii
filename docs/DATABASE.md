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

## Planned Entities & RLS Approach (Phases 3–6)
| Domain | Tables | RLS Model |
|---|---|---|
| Companion | `companion_forms`, `accessories`, `sanctuary_environments`, `sanctuary_items`, `memory_definitions` | Authenticated read-only definitions |
| Companion (User) | `companion_states`, `user_accessories`, `user_sanctuaries`, `user_sanctuary_items`, `user_memories` | Owner-only read; unlocks/memories written server-side only |
| Everyday | `rituals`, `ritual_completions`, `focus_sessions`, `journal_entries`, `sleep_logs`, `tasks` | Strict owner-only CRUD (`user_id = auth.uid()`) |
| Play | `game_results`, `saved_games`, `uno_rooms`, `uno_room_players`, `uno_games`, `uno_hands`, `uno_decks` | `uno_games` room-member read; `uno_hands` owner-only read; `uno_decks` zero client access; mutations via Edge Function / `SECURITY DEFINER` RPC |
| Economy | `currency_balances`, `currency_transactions`, `reward_rules` | Owner-only read on balance/ledger; zero direct client writes; all grants/spends via idempotent server RPC |
| Progression | `achievements`, `user_achievements` | Authenticated read on definitions; owner-only read on progress; server-triggered updates |
