# AURI — Database Plan

## Conventions
- UUID primary keys (`gen_random_uuid()`), UTC `timestamptz` timestamps (`created_at`, `updated_at` maintained by trigger).
- Local calendar dates (`completed_on`, `night_of`) computed in the user's IANA timezone at action time and stored as `date` columns.
- Deliberate `on delete cascade` from `auth.users` / `profiles` so account deletion removes all private user data.
- Check constraints for enums, ranges, and non-negative balances; unique constraints for single-per-day/single-per-user invariants.
- All schema changes live in `supabase/migrations/`.

## Planned Entities & RLS Approach
| Domain | Tables | RLS Model |
|---|---|---|
| Identity | `profiles`, `user_settings`, `rate_limits` | Owner-only read/write; cross-user lookup via privacy-checked `lookup_public_profile` RPC only |
| Companion | `companion_forms`, `accessories`, `sanctuary_environments`, `sanctuary_items`, `memory_definitions` | Authenticated read-only definitions |
| Companion (User) | `companion_states`, `user_accessories`, `user_sanctuaries`, `user_sanctuary_items`, `user_memories` | Owner-only read; unlocks/memories written server-side only |
| Everyday | `rituals`, `ritual_completions`, `focus_sessions`, `journal_entries`, `sleep_logs`, `tasks` | Strict owner-only CRUD (`user_id = auth.uid()`) |
| Play | `game_results`, `saved_games`, `uno_rooms`, `uno_room_players`, `uno_games`, `uno_hands`, `uno_decks` | `uno_games` room-member read; `uno_hands` owner-only read; `uno_decks` zero client access; mutations via Edge Function / `SECURITY DEFINER` RPC |
| Economy | `currency_balances`, `currency_transactions`, `reward_rules` | Owner-only read on balance/ledger; zero direct client writes; all grants/spends via idempotent server RPC |
| Progression | `achievements`, `user_achievements` | Authenticated read on definitions; owner-only read on progress; server-triggered updates |
