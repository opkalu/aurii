# AURI — Technical & Product Decisions

## 2026-12-05 — Feature-Pillar Architecture with Public Barrel Isolation
- **Decision:** Organize `src/features/*` by product pillar (`auth`, `home`, `companion`, `everyday`, `play`, `profile`) where cross-feature imports go strictly through each feature's `index.ts`.
- **Reason:** Prevents tangled coupling across independent pillars (e.g., Companion, Everyday, and Play can evolve and lazy-load independently).
- **Consequences:** All shared primitives, date helpers, validation schemas, icons, and audio synthesis live in `src/shared/`.

## 2026-12-05 — Strict Light-Mode Earthy Cozy Palette (Purple Banned)
- **Decision:** Standardize on warm paper/forest/sienna/ochre tokens (`tokens.css`), banning purple hues everywhere and consuming semantic CSS variables in components.
- **Reason:** Establishes a distinct, calm field-journal and greenhouse aesthetic instead of generic dark/purple SaaS UI.
- **Alternatives considered:** Multi-theme / generic Tailwind utility defaults.
- **Consequences:** Custom CSS classes (`.auri-*`) + semantic tokens in `tokens.css`/`global.css`; SVG illustrations and Nyri character design strictly reuse AURI hex values.

## 2026-12-05 — Self-Hosted Variable Fonts Under 120 KB Budget
- **Decision:** Copy Latin variable WOFF2 files for `Fraunces Variable` and `Instrument Sans Variable` into `public/fonts/` via `scripts/build-assets.mjs` and preload normal weights in `index.html`.
- **Reason:** Eliminates external font requests/tracking, guarantees consistent typography offline/PWA, and stays under the 120 KB budget (96.2 KB actual).
- **Consequences:** Non-Latin glyphs fall back to system sans/serif.

## 2026-12-05 — Custom 24×24 SVG Icon System (`IconShell`)
- **Decision:** Author all UI, navigation, and Everyday icons as lightweight React SVG components wrapping `IconShell` (`1.75px` stroke, rounded caps/joins).
- **Reason:** Exact stroke weight harmony with `Instrument Sans`, zero external icon-pack bloat, and consistent accessibility (`aria-hidden` vs `role="img"`).
- **Consequences:** New icons (e.g., for Phase 4–6) should be added to `src/shared/icons/` and verified in `DevIconsPage.tsx` and `icons.test.tsx`.

## 2026-12-05 — Crockford Base32 Immutable `AURI-XXXX-XXXX` IDs + Rate-Limited Username RPC
- **Decision:** Auto-generate immutable `AURI-XXXX-XXXX` identifiers (excluding `I, L, O, U`) on signup via `handle_new_user()`, block direct `username` column updates in a `BEFORE UPDATE` trigger, and enforce validation/reserved words/rate limiting inside `update_username()` `SECURITY DEFINER` RPC.
- **Reason:** Client validation alone cannot enforce uniqueness, reserved names, immutability, or rate limits (`3/day` username change, `30/min` profile lookup).
- **Consequences:** Usernames can only be updated via `supabase.rpc('update_username', ...)`; client `profiles.update()` only mutates display name, avatar, and privacy flags.

## 2026-12-05 — Graceful Null Supabase Client When Unconfigured
- **Decision:** `getSupabaseClient()` returns `null` when `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are absent/invalid rather than throwing or falling back to mock data.
- **Reason:** Keeps local unconfigured builds honest and crash-free while refusing to invent fake user data.
- **Consequences:** Auth pages display setup guidance when `configured === false`.

## 2026-12-05 — Local Calendar Dates in User IANA Timezone (`date` Columns)
- **Decision:** Store `completed_on`, `entry_date`, `night_of`, and `due_on` as Postgres `date` computed in the user's configured `user_settings.timezone` (`src/shared/dates/localDate.ts` using `date-fns-tz` + UTC arithmetic).
- **Reason:** Prevents midnight UTC rollovers from attributing late-evening rituals or sleep logs to the wrong local day, and avoids DST arithmetic drift.
- **Consequences:** Cross-timezone travel shifts "today" according to `user_settings.timezone`, while historical `date` rows stay anchored to the day they were logged.

## 2026-12-05 — Procedural Web Audio Soundscapes & SVG/AVIF Asset Pipeline
- **Decision:** Synthesize Focus ambient soundscapes (`rain`, `forest`, `hearth`, `river`) and completion chimes via Web Audio API (`SoundscapeEngine`), and compile authored SVGs in `assets-src/` to `640w`/`1280w` AVIF+WebP via `sharp` + `svgo`.
- **Reason:** Zero audio asset downloads, offline-first compatibility, and predictable image byte budgets (`<= 120 KB` at `640w`).
- **Consequences:** Soundscapes work offline and respect `user_settings.sound_enabled`, though playback requires user gesture in browsers with autoplay restrictions.

## 2026-12-05 — NetworkOnly Service Worker Policy for Supabase API
- **Decision:** Configure `vite-plugin-pwa` Workbox runtime caching with `NetworkOnly` for `^https:\/\/.*\.supabase\.co\/.*`.
- **Reason:** Prevents private user data (especially `journal_entries`, profiles, sleep logs) from persisting in shared/stale service worker caches.
- **Consequences:** Offline resilience for Journal relies on explicit `localStorage` draft autosave (`auri.journal.draft.<userId>`) rather than cached API reads.

## 2026-12-06 — `.ai/memory/` Persistent Memory System
- **Decision:** Establish `.ai/memory/` (11 structured files) + root `GEMINI.md` protocol while preserving existing `docs/` files as complementary architecture/design references.
- **Reason:** Ensures every Antigravity session starts with verified project context, clear distinction between repo evidence and live verification, and disciplined memory updates.
- **Consequences:** Both `.ai/memory/` and `docs/` exist; whenever architectural/DB/status changes occur, keep `.ai/memory/` authoritative and update `docs/` if needed so they do not contradict.
