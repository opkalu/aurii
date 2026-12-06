# AURI — Changelog

Chronological record of meaningful changes reconstructed from git history and repository inspection.

---

## 2026-12-06 — Persistent Project Memory & Antigravity Protocol
- **Memory system:** Created `.ai/memory/` with 11 structured project memory documents (`PROJECT_OVERVIEW.md`, `CURRENT_STATE.md`, `TASK_TRACKER.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_LANGUAGE.md`, `DECISIONS.md`, `BUGS_AND_ISSUES.md`, `DEVELOPMENT_RULES.md`, `CHANGELOG.md`, `SESSION_LOG.md`).
- **Instructions:** Created root [GEMINI.md](file:///data/data/com.termux/files/home/auri/GEMINI.md) establishing mandatory startup, development, completion, creative voice, integrity, and reconciliation protocols.
- **Code changes:** None (documentation and project memory setup only).

## 2026-12-05 — Phase 3: Everyday Pillar (`750429e`, commit `"nigo"`)
- **Database:** Added [0002_everyday.sql](file:///data/data/com.termux/files/home/auri/supabase/migrations/0002_everyday.sql) (`rituals`, `ritual_completions`, `focus_sessions`, `journal_entries`, `sleep_logs`, `tasks`, strict owner-only RLS, extended `export_my_data()`) and [0002_everyday_rls.sql](file:///data/data/com.termux/files/home/auri/supabase/tests/0002_everyday_rls.sql).
- **Frontend features:** Implemented `RitualsPage`, `FocusPage`, `JournalPage`, `SleepPage`, `PlannerPage`, `StatisticsPage`, `EverydayChrome`, Everyday queries/mutations (`queries.ts`), pure summary calculations (`stats.ts`), and Home `Today` integration (`useEverydayTodaySummary`).
- **Shared utilities:** Added `src/shared/dates/localDate.ts` (`date-fns-tz` timezone calendar arithmetic), `src/shared/audio/soundscapes.ts` (procedural Web Audio ambient soundscapes + completion chime), `src/shared/validation/everyday.ts`, and `TextArea` in `Field.tsx`.
- **Assets & tests:** Added 6 Everyday sub-tool hero SVGs -> AVIF/WebP rasters, 4 empty-state SVGs (`empty-focus`, `empty-journal`, `empty-sleep`, `empty-statistics`), and Vitest suites (`localDate.test.ts`, `stats.test.ts`, `everydayPages.test.tsx`).

## 2026-12-05 — Phase 2: Core Auth, Identity, Profile, Settings & Home (`e6759c7`)
- **Database & Edge Function:** Added [0001_core_identity.sql](file:///data/data/com.termux/files/home/auri/supabase/migrations/0001_core_identity.sql) (`profiles`, `user_settings`, `rate_limits`, Crockford Base32 `generate_auri_id()`, `handle_new_user()`, `update_username()`, `lookup_public_profile()`, `export_my_data()`, `avatars` bucket + RLS), [0001_core_identity_rls.sql](file:///data/data/com.termux/files/home/auri/supabase/tests/0001_core_identity_rls.sql), `supabase/functions/delete-account/index.ts`, and `tests/rls-migration-check.test.ts`.
- **Auth & Profile:** Implemented `AuthContext`, `RequireAuth`, `SignInPage`, `SignUpPage`, `AuthCallbackPage`, `ProfilePage` (`ProfileIdentitySection`, `ProfilePreferencesSection`, `ProfileAccountSection`), `avatarUpload.ts`, and `src/shared/validation/identity.ts`.
- **UI & Home:** Added shared UI components (`Avatar`, `Button`, `Dialog`, `EmptyState`, `Field`, `InlineFeedback`, `Skeleton`), 12 preset avatar SVGs, 3 empty-state SVGs, and customizable `HomePage` layout (`home_layout`).
- **Tests:** Added `AuthFlow.test.tsx`, `HomePage.test.tsx`, `ProfilePage.test.tsx`, `identity.test.ts`.

## 2026-12-05 — Phase 1: Foundation & Art Direction (`7b8bcdf`)
- **Scaffold:** Initialized React 19 + TypeScript + Vite 8 + VitePWA + React Router + TanStack Query + Vitest + ESLint project.
- **Design system & shell:** Created `tokens.css`, `fonts.css`, `global.css`, self-hosted variable fonts, `AppLayout.tsx`, `router.tsx`, `ErrorBoundary.tsx`, `DevIconsPage.tsx`, and custom `24×24` SVG icon library.
- **Art direction & pipeline:** Authored AURI brand marks/icons, Nyri character design sheet & resting SVG, Everyday overview windowsill hero (`assets-src/everyday-overview-hero.svg`), `scripts/build-assets.mjs`, `scripts/verify-assets.mjs`, `scripts/verify-security.mjs`, and `docs/*`.
