# AURI — Project Overview

## What AURI Is
AURI is a calm, personal web application and Progressive Web App (PWA) bringing together an original companion sanctuary (**Nyri**), private daily-life tools (**Everyday**), and quiet tabletop and field games (**Play**) inside one cohesive world.

Its aesthetic and editorial tone draw from a hand-bound field journal, a greenhouse at dusk, and a wooden game box: earthy, cozy, atmospheric, modern fantasy with crisp typography and zero neon or purple clichés.

## Actual Purpose & Identity
- **One home, three pillars:**
  1. **Companion (Nyri)** — An original hearth-and-moss sanctuary creature living in a calm clearing, meant to reflect presence and quiet milestones without guilt mechanics or noisy notifications.
  2. **Everyday** — Six standalone personal tools grounded in the user's local calendar day and IANA timezone: Rituals, Focus, Journal, Sleep, Planner, and Life Statistics.
  3. **Play** — A quiet game shelf planned for Chess, online multiplayer card games (UNO-style rooms), and short one-handed minigames, loaded lazily per game module.
- **Honest, non-punitive design:** Missing a ritual day never resets a punishing streak counter. Statistics show real recorded numbers or honest empty states—never fabricated sample data.
- **Privacy first:** Journal entries and personal logs are strictly owner-scoped via Postgres Row Level Security (RLS), never logged to diagnostics or cached by the service worker.

## Current Scope vs. Planned Roadmap
AURI is organized across seven build phases (evidence from `docs/IMPLEMENTATION_STATUS.md`, `git log`, and `src/`):
- **Phase 1 — Foundation & Art Direction:** Scaffold, design tokens, self-hosted fonts, responsive navigation shell, custom icon library, asset build/verification pipeline, brand identity, and Nyri character design sheet.
- **Phase 2 — Core Identity & Home:** Supabase Auth (password + magic link), immutable Crockford Base32 `AURI-XXXX-XXXX` ID, username management, 12 preset SVG avatars + custom avatar upload, profile visibility/lookup, user settings, customizable Home layout, JSON data export, and server-side account deletion.
- **Phase 3 — Everyday Pillar:** All six Everyday sub-tools (`Rituals`, `Focus`, `Journal`, `Sleep`, `Planner`, `Statistics`), procedural Web Audio soundscapes, local-date timezone arithmetic, Home summary cards, and `0002_everyday.sql`.
- **Phase 4 — Companion:** Interactive Nyri modular renderer, accessories, sanctuary environments/items, and memories *(planned, not implemented)*.
- **Phase 5 — Economy & Achievements:** Sparks/Sol currencies, idempotent server-side reward/spend ledger, and achievements *(planned, not implemented)*.
- **Phase 6 — Play:** Lazy `GameShell`, Web Worker Chess (`chess.js` already in dependencies), multiplayer card rooms, and minigames *(planned, not implemented)*.
- **Phase 7 — Polish & Audits:** Full accessibility, performance budget, and PWA offline/install audits *(partially prepared, not yet audited)*.

## Target Platform
- **Primary:** Mobile-first responsive web browser & installable PWA (`<1024px` bottom navigation bar; `>=1024px` collapsible sticky desktop sidebar).
- **Build target:** `es2022` modern evergreen browsers with `vite-plugin-pwa` (Workbox static precaching + `NetworkOnly` for Supabase origins).

## Technology Stack
- **Frontend:** React `19.3.1`, TypeScript `5.9.3` (strict mode + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`), Vite `8.4.1`, React Router `8.5.3` (lazy data routes).
- **State & Forms:** TanStack React Query `5.108.5`, React Hook Form `7.92.0`, Zod `4.6.7`, `@hookform/resolvers` `7.0.12`.
- **UI & Motion:** Custom semantic CSS tokens (`src/shared/styles/tokens.css`, `global.css`), Radix Dialog `1.3.2`, Motion `15.0.1`, custom 24×24 SVG icon components (`src/shared/icons/`), self-hosted variable WOFF2 fonts (`Fraunces Variable`, `Instrument Sans Variable`).
- **Dates & Audio:** `date-fns` `4.4.0`, `date-fns-tz` `3.2.0`, procedural Web Audio API (`src/shared/audio/soundscapes.ts`).
- **Backend:** Supabase (`@supabase/supabase-js` `2.120.0`), PostgreSQL migrations + RLS + `SECURITY DEFINER` RPCs (`supabase/migrations/`), Deno Edge Function (`supabase/functions/delete-account/index.ts`), Supabase Storage (`avatars` bucket).
- **Tooling & Verification:** Vitest `5.1.2` + Testing Library + jsdom, ESLint `10.16.0` (`strictTypeChecked`), Sharp + SVGO (`scripts/build-assets.mjs`), `scripts/verify-assets.mjs`, `scripts/verify-security.mjs`.
- **Pre-installed for future use:** `chess.js` `1.4.0` (in `package.json`, not yet imported in `src/`).

## Important Project Constraints
1. **No purple anywhere:** Purple hues are strictly banned across CSS tokens, illustrations, icons, and UI accents.
2. **Strict feature isolation:** Features under `src/features/*` import from sibling features only via their public `index.ts` barrel.
3. **Security boundaries:** Never place `service_role` keys or `dangerouslySetInnerHTML` in `src/` or `dist/`. Every `public.*` table must enable RLS and never use `using (true)`. Every `SECURITY DEFINER` function must set `search_path = ''`.
4. **No fake data or mock backends in product code:** Unconfigured environments or empty accounts must show honest setup guidance or empty states.
5. **Local calendar accuracy:** Daily records (`completed_on`, `entry_date`, `night_of`, `due_on`) must respect the user's configured IANA timezone via `src/shared/dates/localDate.ts`.
6. **Budgeted assets:** Self-hosted Latin variable fonts stay under 120 KB (currently 96.2 KB across 3 `.woff2` files); `-640` mobile hero rasters stay `<= 120 KB`.
