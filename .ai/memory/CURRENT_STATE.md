# AURI — Current State

Last verified against repository code on **2026-12-06**.

## Overall Development Status
AURI has completed **code and unit/component-test implementation** through **Phase 3 (Everyday Pillar)**, building on **Phase 1 (Foundation & Art Direction)** and **Phase 2 (Core Auth, Identity, Profile, Settings, Customizable Home)**. Phases 4–7 (`Companion` interactivity, `Economy & Achievements`, `Play` games, and final `Accessibility/Performance/PWA` audits) have not started in code beyond shells and design sheets.

> **Important distinction:** Frontend unit/component tests, TypeScript checks, ESLint, production Vite build, asset verification, and static SQL migration checks run locally with mocked Supabase clients/hooks. **Live Supabase database state, applied remote migrations, Edge Function deployment, live Postgres RLS tests, and real browser E2E/visual verification remain unverified** in this environment.

## Working & Verified Functionality (Code + Unit/Build Verified)
- **App Shell & Routing (`src/app/`):** Lazy React Router configuration, `AppLayout` responsive shell (desktop collapsible sidebar + mobile bottom bar), keyboard shortcuts overlay (`?`, `F`, `Shift+G`), `ErrorBoundary`, dev-only `/dev/icons` gallery.
- **Design System & Assets (`src/shared/`, `public/assets/`, `scripts/`):** Semantic CSS tokens, self-hosted `Fraunces Variable` & `Instrument Sans Variable` fonts, 39 custom SVG icons, 34 manifest-tracked assets (brand marks/icons, 7 Everyday AVIF/WebP hero scenes, 7 empty-state SVGs, 12 avatar SVGs, Nyri design sheet & resting SVG).
- **Authentication (`src/features/auth/`):** Email/password sign-in & sign-up, magic link OTP sign-in, `/auth/callback` handler, `RequireAuth` route guard with safe `redirectTo` validation.
- **Profile, Identity & Settings (`src/features/profile/`):** Profile & settings React Query hooks, 12 preset avatars, client-side square resize/WebP upload to `avatars` bucket, immutable `AURI-XXXX-XXXX` ID copy, `update_username` RPC, visibility/lookup controls, `lookup_public_profile` RPC, timezone/week-start/sound/motion/notification preferences form, password update, JSON export (`export_my_data`), local/global sign-out, account deletion dialog calling `delete-account` Edge Function.
- **Customizable Home (`src/features/home/`):** Left Nyri preview column + right customizable `Today` sections (`rituals`, `tasks`, `focus`, `games`; `memories` hidden until Phase 4) backed by `user_settings.home_layout`, plus inline ritual and task completion toggles.
- **Everyday Pillar (`src/features/everyday/`):**
  - **Overview:** Today snapshot metrics + tool list.
  - **Rituals:** CRUD, archive/restore, day-of-week cadence chips, today completion toggle, 7-day cadence dots, 7-day summary.
  - **Focus:** `Date.now()` timestamp-accurate countdown timer, presets + custom minutes, pause/resume/reset/finish early, procedural Web Audio soundscapes (`rain`, `forest`, `hearth`, `river`) + completion chime, session history & delete.
  - **Journal:** Create/edit/delete entries, localStorage draft autosave & restore/discard, search + mood filter + tags.
  - **Sleep:** Per-night upsert in user timezone, 7-night SVG duration chart, 7-night averages, delete.
  - **Planner:** Today/Upcoming/Unscheduled/Completed tabs, CRUD, priority, recurrence (`none`, `daily`, `weekdays`, `weekly`), automatic next-occurrence creation on completion.
  - **Statistics:** 7/30/90-day real-data aggregation across Rituals, Focus, Sleep, Journal, and Tasks + 14-day Focus SVG bar chart + mood distribution.

## Incomplete / Placeholder Functionality
- **Companion (`src/features/companion/CompanionPage.tsx`):** Displays static `/assets/companion/nyri-design-sheet.svg` only. No modular Nyri renderer, accessories, sanctuary placement, or memories engine.
- **Home Memories Section (`HomePage.tsx`):** Returns `null` pending Phase 4.
- **Play (`src/features/play/PlayPage.tsx`):** Static placeholder card announcing Phase 6. `chess.js` is in `package.json` but unused.
- **Economy & Achievements:** No feature module, routes, or migrations exist yet (only `SparksIcon` and `SolIcon` exist).
- **Wired-to-UI-only Settings:** `reduced_motion_override` (`'system' | 'reduce' | 'allow'`) is saved to Postgres, but `AppLayout.tsx` hardcodes `<MotionConfig reducedMotion="user">` and ignores the user preference. `notifications_enabled` requests browser permission and saves to Postgres, but no reminder scheduler exists.

## Recently Completed Work
- Commit `750429e` ("nigo", 2026-12-05): Implemented Phase 3 Everyday pillar (`0002_everyday.sql`, `0002_everyday_rls.sql`, 6 Everyday sub-tools, `EverydayChrome`, `stats.ts`, `localDate.ts`, `soundscapes.ts`, `everyday.ts` validation, 6 scene hero SVGs -> AVIF/WebP, 4 empty-state SVGs, Home summary integration, and unit/component tests).

## Current Development Focus & Blockers
- **Immediate focus:** Verify live Supabase state (whether `0001_core_identity.sql`, `0002_everyday.sql`, and `delete-account` Edge Function are pushed/deployed to the configured Supabase project) and fix wired gaps (`reduced_motion_override`, 404 route, recurring task atomicity) before starting Phase 4.
- **Environment note:** `.env` has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` populated, while live database inspection/migration push and headless browser visual/E2E runs were not available in this CLI session.

## Immediate Next Steps
1. Reconcile live Supabase project state (`0001_core_identity.sql`, `0002_everyday.sql`, `delete-account` Edge Function, and SQL RLS test suites).
2. Fix Phase 2/3 defects documented in `.ai/memory/BUGS_AND_ISSUES.md` (notably `reduced_motion_override` wiring, catch-all 404 route, and recurring task completion atomicity).
3. Plan and begin Phase 4 (Companion: Nyri modular renderer, sanctuary, accessories, memories) once Phase 2/3 live verification is confirmed.
