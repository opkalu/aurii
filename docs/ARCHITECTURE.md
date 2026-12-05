# AURI — Architecture

## Structure
AURI is structured by feature pillar with strict module isolation:

- `src/app/` — router (`createBrowserRouter` with lazy routes), providers (`QueryClientProvider`, `MotionConfig`), responsive shell (`AppLayout`), and error boundaries.
- `src/features/` — independent product modules (`home`, `companion`, `everyday`, `play`, `profile`, `economy`, `achievements`). Features import from other features only via their public `index.ts`.
- `src/shared/` — design tokens (`styles/tokens.css`), custom icon set (`icons/`), procedural Web Audio (`audio/`), shared components, validation schemas, and date helpers.
- `src/integrations/supabase/` — browser Supabase client and generated database types.
- `supabase/` — SQL migrations, Edge Functions, and RLS/constraint tests.

## Code Splitting
- Every top-level route and Everyday sub-tool loads lazily via React Router `lazy` route definitions.
- Each Play game is an independent `GameModule` lazy-loaded only when its route is visited.
- Chess AI runs inside a dedicated Web Worker so search never blocks the main thread.

## Asset Pipeline
- Authored vector sources live in `assets-src/` and `public/assets/`.
- `scripts/build-assets.mjs` copies Latin variable `.woff2` fonts, optimizes SVGs with SVGO, and renders heavy scenes to `640w` and `1280w` AVIF/WebP rasters.
- `public/assets/manifest.json` tracks status (`final` / `in-progress`) and provenance (`authored-svg` / `generated` / `procedural`), verified by `scripts/verify-assets.mjs`.
