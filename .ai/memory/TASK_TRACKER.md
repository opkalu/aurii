# AURI — Task Tracker

Status legend:
- **Verified (Unit/Build):** Implemented in code and verified via static checks / mocked unit tests / build scripts.
- **Verified (Live):** Verified against live Supabase and/or real browser runtime.
- **Implemented (Unverified Live):** Code exists; live backend/browser integration not yet verified.
- **Not Started / Pending / Blocked / Cancelled:** Self-explanatory.

---

## Completed (Code + Unit/Build Verified)

### Phase 1: Foundation, Shell & Art Direction
- **Project scaffold & strict TypeScript/ESLint/Vite/Vitest configuration**
  - Files: [package.json](file:///data/data/com.termux/files/home/auri/package.json), [tsconfig.app.json](file:///data/data/com.termux/files/home/auri/tsconfig.app.json), [eslint.config.js](file:///data/data/com.termux/files/home/auri/eslint.config.js), [vite.config.ts](file:///data/data/com.termux/files/home/auri/vite.config.ts), [vitest.config.ts](file:///data/data/com.termux/files/home/auri/vitest.config.ts)
  - Status: Implemented; build, typecheck, lint verified.
- **Design tokens, self-hosted fonts & global styles**
  - Files: [tokens.css](file:///data/data/com.termux/files/home/auri/src/shared/styles/tokens.css), [fonts.css](file:///data/data/com.termux/files/home/auri/src/shared/styles/fonts.css), [global.css](file:///data/data/com.termux/files/home/auri/src/shared/styles/global.css), [index.html](file:///data/data/com.termux/files/home/auri/index.html)
  - Status: Implemented; font payload 96.2 KB verified on disk.
- **Responsive application shell & lazy router**
  - Files: [AppLayout.tsx](file:///data/data/com.termux/files/home/auri/src/app/AppLayout.tsx), [router.tsx](file:///data/data/com.termux/files/home/auri/src/app/router.tsx), [providers.tsx](file:///data/data/com.termux/files/home/auri/src/app/providers.tsx), [ErrorBoundary.tsx](file:///data/data/com.termux/files/home/auri/src/shared/components/ErrorBoundary.tsx)
  - Status: Verified via [AppLayout.test.tsx](file:///data/data/com.termux/files/home/auri/src/app/__tests__/AppLayout.test.tsx). Live browser viewport check pending.
- **Custom 24×24 SVG icon library (39 icons) & dev gallery**
  - Files: [src/shared/icons/](file:///data/data/com.termux/files/home/auri/src/shared/icons/index.ts), [DevIconsPage.tsx](file:///data/data/com.termux/files/home/auri/src/app/DevIconsPage.tsx)
  - Status: Verified via [icons.test.tsx](file:///data/data/com.termux/files/home/auri/src/shared/icons/__tests__/icons.test.tsx).
- **Asset build & manifest verification pipeline + brand/Nyri/Everyday artwork**
  - Files: [build-assets.mjs](file:///data/data/com.termux/files/home/auri/scripts/build-assets.mjs), [verify-assets.mjs](file:///data/data/com.termux/files/home/auri/scripts/verify-assets.mjs), [manifest.json](file:///data/data/com.termux/files/home/auri/public/assets/manifest.json), [manifest.test.ts](file:///data/data/com.termux/files/home/auri/tests/manifest.test.ts)
  - Status: Verified on disk (34 manifest entries).

### Phase 2: Core Identity, Auth, Profile, Settings & Home (Frontend + SQL Authored)
- **Auth provider, route guard, sign-in, sign-up, callback**
  - Files: [AuthContext.tsx](file:///data/data/com.termux/files/home/auri/src/features/auth/AuthContext.tsx), [RequireAuth.tsx](file:///data/data/com.termux/files/home/auri/src/features/auth/RequireAuth.tsx), [SignInPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/auth/SignInPage.tsx), [SignUpPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/auth/SignUpPage.tsx), [AuthCallbackPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/auth/AuthCallbackPage.tsx)
  - Status: Unit-verified with mocked `useAuth` ([AuthFlow.test.tsx](file:///data/data/com.termux/files/home/auri/src/features/auth/__tests__/AuthFlow.test.tsx)). Live Supabase auth E2E unverified.
- **Core identity validation & shared UI primitives**
  - Files: [identity.ts](file:///data/data/com.termux/files/home/auri/src/shared/validation/identity.ts), [src/shared/components/](file:///data/data/com.termux/files/home/auri/src/shared/components/index.ts), `public/assets/avatars/` (12 SVGs)
  - Status: Unit-verified ([identity.test.ts](file:///data/data/com.termux/files/home/auri/src/shared/validation/__tests__/identity.test.ts)).
- **Profile identity, avatar upload, preferences, export & account deletion UI**
  - Files: [ProfilePage.tsx](file:///data/data/com.termux/files/home/auri/src/features/profile/ProfilePage.tsx), [ProfileIdentitySection.tsx](file:///data/data/com.termux/files/home/auri/src/features/profile/ProfileIdentitySection.tsx), [ProfilePreferencesSection.tsx](file:///data/data/com.termux/files/home/auri/src/features/profile/ProfilePreferencesSection.tsx), [ProfileAccountSection.tsx](file:///data/data/com.termux/files/home/auri/src/features/profile/ProfileAccountSection.tsx), [avatarUpload.ts](file:///data/data/com.termux/files/home/auri/src/features/profile/avatarUpload.ts), [queries.ts](file:///data/data/com.termux/files/home/auri/src/features/profile/queries.ts)
  - Status: Component-tested with mocked queries ([ProfilePage.test.tsx](file:///data/data/com.termux/files/home/auri/src/features/profile/__tests__/ProfilePage.test.tsx)). Live RPC/Storage/Edge Function execution unverified.
- **Customizable Home layout & Today cards**
  - Files: [HomePage.tsx](file:///data/data/com.termux/files/home/auri/src/features/home/HomePage.tsx)
  - Status: Component-tested with mocked queries ([HomePage.test.tsx](file:///data/data/com.termux/files/home/auri/src/features/home/__tests__/HomePage.test.tsx)).
- **Core identity SQL migration, RLS tests & delete-account Edge Function**
  - Files: [0001_core_identity.sql](file:///data/data/com.termux/files/home/auri/supabase/migrations/0001_core_identity.sql), [0001_core_identity_rls.sql](file:///data/data/com.termux/files/home/auri/supabase/tests/0001_core_identity_rls.sql), [delete-account/index.ts](file:///data/data/com.termux/files/home/auri/supabase/functions/delete-account/index.ts), [rls-migration-check.test.ts](file:///data/data/com.termux/files/home/auri/tests/rls-migration-check.test.ts)
  - Status: Static SQL check passed. Live Postgres push/execution unverified.

### Phase 3: Everyday Pillar (Frontend + SQL Authored)
- **Timezone-aware date arithmetic & Everyday validation schemas**
  - Files: [localDate.ts](file:///data/data/com.termux/files/home/auri/src/shared/dates/localDate.ts), [everyday.ts](file:///data/data/com.termux/files/home/auri/src/shared/validation/everyday.ts)
  - Status: Unit-verified ([localDate.test.ts](file:///data/data/com.termux/files/home/auri/src/shared/dates/__tests__/localDate.test.ts)).
- **Procedural Web Audio soundscape engine & completion chime**
  - Files: [soundscapes.ts](file:///data/data/com.termux/files/home/auri/src/shared/audio/soundscapes.ts)
  - Status: Typechecked and built; audio playback not automated in browser.
- **Everyday sub-tools (Overview, Rituals, Focus, Journal, Sleep, Planner, Statistics)**
  - Files: [EverydayPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/EverydayPage.tsx), [RitualsPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/RitualsPage.tsx), [FocusPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/FocusPage.tsx), [JournalPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/JournalPage.tsx), [SleepPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/SleepPage.tsx), [PlannerPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/PlannerPage.tsx), [StatisticsPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/StatisticsPage.tsx), [queries.ts](file:///data/data/com.termux/files/home/auri/src/features/everyday/queries.ts), [stats.ts](file:///data/data/com.termux/files/home/auri/src/features/everyday/stats.ts)
  - Status: Component & helper unit tests pass with mocked queries ([everydayPages.test.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/__tests__/everydayPages.test.tsx), [stats.test.ts](file:///data/data/com.termux/files/home/auri/src/features/everyday/__tests__/stats.test.ts)). Live Supabase CRUD unverified.
- **Everyday SQL migration & RLS test script**
  - Files: [0002_everyday.sql](file:///data/data/com.termux/files/home/auri/supabase/migrations/0002_everyday.sql), [0002_everyday_rls.sql](file:///data/data/com.termux/files/home/auri/supabase/tests/0002_everyday_rls.sql)
  - Status: Static SQL check passed. Live Postgres push/execution unverified.

---

## In Progress
- None (no active feature implementation running; memory system initialization complete).

---

## Pending

### Live Verification & Phase 2/3 Hardening
1. **Verify/apply `0001_core_identity.sql`, `0002_everyday.sql`, and `delete-account` Edge Function on target Supabase project**
   - Dependencies: Supabase CLI / project access
   - Verification: Execute `0001_core_identity_rls.sql` & `0002_everyday_rls.sql` in rolled-back test transactions; test signup, RPCs, storage upload, and account deletion.
2. **Wire `user_settings.reduced_motion_override` to `MotionConfig` & CSS**
   - Files: [AppLayout.tsx](file:///data/data/com.termux/files/home/auri/src/app/AppLayout.tsx), [global.css](file:///data/data/com.termux/files/home/auri/src/shared/styles/global.css)
   - Status: Saved in DB, currently ignored at runtime.
3. **Add styled 404 catch-all route in `router.tsx`**
   - Files: [router.tsx](file:///data/data/com.termux/files/home/auri/src/app/router.tsx)
   - Status: Not started.
4. **Make recurring task completion + next-occurrence spawn atomic (server RPC or idempotent guard)**
   - Files: [queries.ts](file:///data/data/com.termux/files/home/auri/src/features/everyday/queries.ts), new SQL migration
   - Status: Not started.
5. **Replace internal "Phase 4 / Phase 6" user-facing placeholder text with natural AURI copy**
   - Files: [HomePage.tsx](file:///data/data/com.termux/files/home/auri/src/features/home/HomePage.tsx), [PlayPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/play/PlayPage.tsx), [CompanionPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/companion/CompanionPage.tsx)
   - Status: Not started.
6. **Live browser & Playwright E2E / visual viewport verification**
   - Dependencies: Browser binary / Playwright
   - Status: Blocked in headless Termux environment without browser binary.

### Phase 4: Companion (Nyri Engine, Accessories, Sanctuary, Memories)
- Modular Nyri SVG renderer supporting 7 expressions and 6 anchor points (`docs/NYRI.md`).
- 12+ wearable accessories, 3 sanctuary environments, 24+ sanctuary placement items, 10+ memory vignettes.
- Companion SQL migration (`companion_forms`, `accessories`, `sanctuary_environments`, `sanctuary_items`, `memory_definitions`, user tables with server-side unlock validation).
- Populate `memories` section in `HomePage.tsx` when user memories exist.
- Dependencies: Phase 2/3 live DB verification.

### Phase 5: Economy & Achievements
- Sparks & Sol currency ledger (`currency_balances`, `currency_transactions`, `reward_rules`) with idempotent server RPCs.
- Achievement definitions & progress (`achievements`, `user_achievements`) with 20+ category badges.
- Dependencies: Phase 4.

### Phase 6: Play (GameShell, Chess, UNO Multiplayer, Minigames)
- Lazy `GameShell` module wrapper (`src/features/play/`).
- Original Chess set/boards + Web Worker AI using `chess.js`.
- Multiplayer UNO-style card rooms (`uno_rooms`, `uno_room_players`, `uno_games`, `uno_hands`, `uno_decks` with zero client access to `uno_decks`).
- 3 original one-handed minigames + `game_results` / `saved_games`.
- Dependencies: Phase 5 (for rewards/sparks integration).

### Phase 7: Accessibility, Performance Budgets & PWA Audit
- Full keyboard/screen-reader/contrast verification across all routes.
- Bundle size & asset budget audit.
- Offline & service worker update prompt (`vite-plugin-pwa` `registerType: 'prompt'`) UI wiring and audit.
- Reminder notifications scheduler if `notifications_enabled` remains a supported feature.

---

## Blocked
- **Automated live browser visual inspection & Playwright E2E:** Blocked until run in an environment with Chromium/Playwright available.

## Cancelled
- None.
