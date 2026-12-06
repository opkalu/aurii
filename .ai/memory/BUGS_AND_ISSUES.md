# AURI — Bugs, Issues & Technical Debt

Only issues verified by reading source files or running checks are recorded here.

---

## Active Bugs & Incomplete Wiring

### 1. `reduced_motion_override` user preference is ignored at runtime
- **Severity:** Medium
- **Affected functionality:** Accessibility / Motion preferences (`AppLayout.tsx`, `ProfilePreferencesSection.tsx`, `global.css`).
- **Details:** `user_settings.reduced_motion_override` (`'system' | 'reduce' | 'allow'`) is stored in Postgres and editable in Profile Preferences, but [AppLayout.tsx](file:///data/data/com.termux/files/home/auri/src/app/AppLayout.tsx#L98) hardcodes `<MotionConfig reducedMotion="user">` and CSS only checks `@media (prefers-reduced-motion: reduce)`. Selecting `'reduce'` or `'allow'` in Profile has no runtime effect.
- **Investigation / Resolution:** Open (unfixed). Needs `useUserSettingsQuery()` integration at shell/root level to map `'reduce'` -> `'always'`, `'allow'` -> `'never'`, `'system'` -> `'user'` plus a root data attribute/class for CSS transitions.

### 2. `notifications_enabled` preference has no reminder scheduler
- **Severity:** Low / Medium
- **Affected functionality:** Profile Preferences (`ProfilePreferencesSection.tsx`).
- **Details:** Toggling `notifications_enabled` calls `Notification.requestPermission()` and saves the flag to `user_settings`, but no code schedules or dispatches any ritual/focus/planner notifications.
- **Investigation / Resolution:** Open. Either implement in-session reminder scheduling (matching the UI hint: *"Browser reminders work while AURI is open or installed and recently active"*) or clearly mark as upcoming.

### 3. Non-atomic recurring task completion can duplicate or drop next occurrence
- **Severity:** Medium
- **Affected functionality:** Planner (`useToggleTaskCompletionMutation` in [src/features/everyday/queries.ts](file:///data/data/com.termux/files/home/auri/src/features/everyday/queries.ts#L600-L641)).
- **Details:** Marking a recurring task complete performs a client `UPDATE` followed by a separate client `INSERT` for the next due date.
  - If the `INSERT` fails after `UPDATE` succeeds, the recurrence chain silently breaks.
  - Toggling a recurring task completed -> incomplete -> completed spawns duplicate future task rows each time.
- **Investigation / Resolution:** Open. Should be handled via an idempotent server RPC or explicit guard.

### 4. No catch-all 404 route in `router.tsx`
- **Severity:** Low
- **Affected functionality:** Navigation / Error UX ([src/app/router.tsx](file:///data/data/com.termux/files/home/auri/src/app/router.tsx)).
- **Details:** Unknown URLs fall back to React Router's generic unstyled error screen instead of an AURI-styled 404 page with navigation back to Home.
- **Investigation / Resolution:** Open.

### 5. `JournalPage` & `SleepPage` initial form `todayYmd` & draft user key timing
- **Severity:** Low
- **Affected functionality:** [JournalPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/JournalPage.tsx#L86-L98), [SleepPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/SleepPage.tsx#L45-L55).
- **Details:** `useEverydayContext()` falls back to browser timezone while `useUserSettingsQuery()` is still loading. `useForm` `defaultValues` and `useState(() => readLocalDraft(...))` capture `todayYmd` on first render and do not refresh if `user_settings.timezone` differs from the browser timezone once loaded. Additionally, `SleepPage`'s `values.bedtimeTime > values.wakeTime` heuristic cannot represent >12h or same-hour-next-day sleep cleanly (e.g., `22:00` to `22:00` fails with `diffMinutes <= 0`).
- **Investigation / Resolution:** Open.

### 6. `FocusPage` minor UX/state edge cases
- **Severity:** Low
- **Affected functionality:** [FocusPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/everyday/FocusPage.tsx#L97-L106).
- **Details:**
  - When the timer reaches `0` naturally, `startedAtIsoRef.current` is not cleared to `null` (though `handleStart` overwrites it on next start).
  - Clearing the `Custom minutes` input temporarily evaluates `Number(e.target.value) || 25`, snapping the input back to `25` while typing.
- **Investigation / Resolution:** Open.

### 7. Orphaned uploaded avatar file when switching back to a preset avatar
- **Severity:** Low
- **Affected functionality:** [ProfileIdentitySection.tsx](file:///data/data/com.termux/files/home/auri/src/features/profile/ProfileIdentitySection.tsx#L66-L74).
- **Details:** Selecting a preset avatar sets `avatar_url: null` on `profiles` without removing previously uploaded files under `avatars/<uid>/`. (They are still cleaned up on account deletion or overwritten on next upload.)
- **Investigation / Resolution:** Open.

---

## Technical Debt & Verification Gaps

### TD-1. Live Supabase deployment & RLS execution unverified in workspace
- `.env` has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` configured, and migrations (`0001_core_identity.sql`, `0002_everyday.sql`), Edge Function (`delete-account`), and SQL test scripts (`0001_core_identity_rls.sql`, `0002_everyday_rls.sql`) exist in `supabase/`.
- However, whether migrations/Edge Functions are applied to the live remote project, and live Postgres RLS execution, remain **unverified** in this CLI environment.

### TD-2. No live browser / Playwright E2E or PWA runtime verification
- All 11 Vitest suites run in `jsdom` with mocked Supabase/auth/query hooks. Real browser layout, responsive breakpoints, focus management, Web Audio playback, and `vite-plugin-pwa` update prompts (`registerType: 'prompt'` has no wired toast/dialog UI yet) are unverified.

### TD-3. Internal phase labels in user-facing copy
- [HomePage.tsx](file:///data/data/com.termux/files/home/auri/src/features/home/HomePage.tsx#L272) (*"open in Phase 6"*, *"opens interactively in Phase 4"*) and [PlayPage.tsx](file:///data/data/com.termux/files/home/auri/src/features/play/PlayPage.tsx#L10) (*"arrive in Phase 6"*) expose internal development phase numbers to end users.

### TD-4. Minor documentation mismatch (`docs/DESIGN_SYSTEM.md` icon count)
- `docs/DESIGN_SYSTEM.md` states 38 custom icons (`5` nav + `33` Everyday/UI), whereas [src/shared/icons/index.ts](file:///data/data/com.termux/files/home/auri/src/shared/icons/index.ts) and [DevIconsPage.tsx](file:///data/data/com.termux/files/home/auri/src/app/DevIconsPage.tsx) contain **39** icons (`5` nav + `6` Everyday + `28` UI).

### TD-5. Pre-installed unused dependency (`chess.js`) & permissive Edge Function CORS
- `chess.js` `1.4.0` is in `package.json` ahead of Phase 6 (unused in `src/`).
- `supabase/functions/delete-account/index.ts` uses `'Access-Control-Allow-Origin': '*'`; consider tightening to configured origin(s) before production release.
- `/dev/icons` in `router.tsx` is only mounted when `import.meta.env.DEV` is true, and sits outside `RequireAuth`.

### TD-6. Main bundle chunk exceeds Vite 500 kB warning threshold
- `npm run build` outputs `dist/assets/index-*.js` at `622.97 kB` (`182.74 kB` gzip) and emits Vite's `Some chunks are larger than 500 kB after minification` warning. Should be addressed with manual/dynamic vendor chunk splitting (`supabase-js`, `react-router`, `tanstack/react-query`) before Phase 7 performance audit.
