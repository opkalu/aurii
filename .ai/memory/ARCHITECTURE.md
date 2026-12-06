# AURI — Architecture

## High-Level Architecture
AURI is a client-rendered React + TypeScript Single Page Application & PWA backed by Supabase (Auth, Postgres with RLS, Storage, and Edge Functions). It is organized by **feature pillar** with strict module boundaries.

```
src/
├── main.tsx                    # Global CSS imports (tokens -> fonts -> global) + React root mount
├── app/                        # Shell, providers, router, dev tools
│   ├── App.tsx                 # AppProviders + RouterProvider
│   ├── providers.tsx           # TanStack QueryClientProvider + AuthProvider
│   ├── router.tsx              # createBrowserRouter with lazy route modules + RequireAuth
│   ├── AppLayout.tsx           # Responsive shell (desktop sidebar / mobile bottom nav / shortcuts / ErrorBoundary)
│   └── DevIconsPage.tsx        # DEV-only /dev/icons inspection gallery
├── features/                   # Isolated feature modules (cross-imports ONLY via index.ts)
│   ├── auth/                   # AuthContext, RequireAuth, SignIn, SignUp, AuthCallback
│   ├── home/                   # Customizable Today dashboard & Nyri preview
│   ├── companion/              # CompanionPage (currently Phase 1 design-sheet shell)
│   ├── everyday/               # Everyday overview + 6 sub-tools + queries + pure stats helpers
│   ├── play/                   # PlayPage (currently Phase 6 placeholder shell)
│   └── profile/                # Identity, preset/uploaded avatars, preferences, export, account deletion
├── integrations/supabase/      # Typed Supabase client singleton + hand-mirrored Database types
└── shared/                     # Tokens, fonts, global CSS, UI primitives, 39 icons, dates, audio, validation
```

## Routing & Code Splitting (`src/app/router.tsx`)
Every route uses React Router v7/v8 `lazy` loading so route bundles split cleanly:
- **Public auth routes:**
  - `/auth/sign-in` (`SignInPage`)
  - `/auth/sign-up` (`SignUpPage`)
  - `/auth/callback` (`AuthCallbackPage`)
- **Dev-only route (`import.meta.env.DEV`):**
  - `/dev/icons` (`DevIconsPage`) — note: sits outside `RequireAuth`.
- **Authenticated shell (`/` wrapped in `<RequireAuth><AppLayout /></RequireAuth>`):**
  - `/` (`HomePage`)
  - `/companion` (`CompanionPage`)
  - `/everyday` (`EverydayPage`)
  - `/everyday/rituals` (`RitualsPage`)
  - `/everyday/focus` (`FocusPage`)
  - `/everyday/journal` (`JournalPage`) — gets `.auri-main-inner--reading` (`max-width: 720px`)
  - `/everyday/sleep` (`SleepPage`)
  - `/everyday/planner` (`PlannerPage`)
  - `/everyday/statistics` (`StatisticsPage`)
  - `/play` (`PlayPage`)
  - `/profile` (`ProfilePage`)
- **Gap:** There is currently no `*` catch-all 404 route.

## Responsive Shell (`src/app/AppLayout.tsx`)
- **Mobile & Tablet (`<1024px`):** Fixed 5-column bottom navigation (`Home`, `Companion`, `Everyday`, `Play`, `Profile`) with a `motion` `layoutId` active bar. Automatically hidden when pathname starts with `/play/` or `?fullscreen=1` is present.
- **Desktop (`>=1024px`):** Sticky collapsible sidebar (`248px` expanded / `72px` collapsed rail), showing Everyday sub-links under `Everyday` when active, plus keyboard shortcut trigger (`?`, `F` -> Focus, `Shift+G` -> Play).
- **Error isolation:** `<Outlet />` is wrapped in `<ErrorBoundary>`.

## State Management & Data Flow
1. **Auth State (`AuthContext.tsx`):** Wraps `supabase.auth.getSession()` and `onAuthStateChange()`. Exposes `session`, `user`, `loading`, `configured` (`isSupabaseConfigured`), and auth methods (`signInWithPassword`, `signUpWithPassword`, `signInWithMagicLink`, `updatePassword`, `signOut`).
2. **Server State (TanStack React Query):**
   - `QueryClient` configured in `providers.tsx`: `staleTime: 30_000`, `gcTime: 5 * 60_000`, `retry: 1`, `refetchOnWindowFocus: false`.
   - Profile & settings hooks live in [src/features/profile/queries.ts](file:///data/data/com.termux/files/home/auri/src/features/profile/queries.ts) (`profileKeys`) with optimistic updates on profile/settings/home_layout mutations.
   - Everyday hooks live in [src/features/everyday/queries.ts](file:///data/data/com.termux/files/home/auri/src/features/everyday/queries.ts) (`everydayKeys`) and derive `todayYmd` from `user_settings.timezone` (falling back to browser timezone) via `useEverydayContext()`.
3. **Form & Local UI State:**
   - React Hook Form + Zod (`src/shared/validation/identity.ts` and `everyday.ts`) for validated forms.
   - `JournalPage` persists unsaved new-entry drafts to `window.localStorage` under `auri.journal.draft.<userId>`.
   - `FocusPage` tracks active countdown via `Date.now()` target timestamp (`endTimestampRef`) inside a 250ms interval, avoiding timer drift when tabs sleep.

## Backend Integration (`src/integrations/supabase/`)
- **Client:** `getSupabaseClient()` returns `null` if `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are missing or invalid, allowing unconfigured builds to render setup guidance cleanly without crashing.
- **Database types:** `src/integrations/supabase/database.types.ts` manually mirrors `0001_core_identity.sql` and `0002_everyday.sql`.
- **RPCs called from frontend:** `update_username`, `lookup_public_profile`, `export_my_data`.
- **Storage:** `avatars` public bucket with client-side 256×256 WebP/PNG center-crop resize (`avatarUpload.ts`).
- **Edge Functions:** `delete-account` (`supabase/functions/delete-account/index.ts`) removes the user's avatar objects from `avatars` storage and deletes the `auth.users` row via `service_role` admin client after verifying the caller's JWT.

## Shared Services & Utilities
- **Procedural Audio (`src/shared/audio/soundscapes.ts`):** `SoundscapeEngine` synthesizes pink-ish noise shaped by LFO-modulated `BiquadFilterNode` for `rain`, `forest`, `hearth`, and `river`, plus `playFocusCompleteChime()` (`C5 -> E5` sine bell). Zero audio files downloaded.
- **Local Dates (`src/shared/dates/localDate.ts`):** Uses `date-fns-tz` (`formatInTimeZone`, `fromZonedTime`) and UTC calendar arithmetic (`shiftLocalDate`, `getNextRecurringDate`) to prevent DST bugs.
- **Asset Pipeline (`scripts/`):** `build-assets.mjs` copies variable fonts from `@fontsource-variable/*`, optimizes SVGs with SVGO, renders `assets-src/*.svg` hero illustrations to `640w` and `1280w` AVIF/WebP via `sharp`, and generates PNG app icons. Verified by `verify-assets.mjs` against `public/assets/manifest.json`.
- **PWA (`vite.config.ts`):** `vite-plugin-pwa` with `registerType: 'prompt'`, precaching static shell/fonts/SVGs, `CacheFirst` for `/assets/*` rasters, and `NetworkOnly` for `https://*.supabase.co/*`. (Note: no custom UI prompt component is wired yet for SW update notifications.)

## Workers
- **Planned, not implemented:** A dedicated Chess Web Worker is planned for Phase 6 (`docs/ARCHITECTURE.md`), and `chess.js` `1.4.0` is present in `package.json`, but no worker files exist in `src/` yet.
