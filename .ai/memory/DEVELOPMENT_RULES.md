# AURI — Development Rules

These rules reflect the actual architecture, tooling, security checks, and conventions enforced in this repository.

## 1. Architecture & Module Boundaries
- **Feature isolation:** Code under `src/features/<feature>/` must only import from other features via their public `index.ts` barrel—never reach into another feature's internal files.
- **Lazy routing:** Top-level pages and Everyday sub-tools (and future Play games) must load lazily via `createBrowserRouter` `lazy` routes in [src/app/router.tsx](file:///data/data/com.termux/files/home/auri/src/app/router.tsx).
- **Shared layer:** Cross-feature UI primitives, styles, icons, dates, audio, and Zod schemas belong in `src/shared/`.
- **Database types:** Keep [src/integrations/supabase/database.types.ts](file:///data/data/com.termux/files/home/auri/src/integrations/supabase/database.types.ts) synchronized with `supabase/migrations/*.sql`.
- **No fake data:** Never populate sample/mock habits, tasks, memories, or stats for unconfigured or empty users. Render honest empty states (`EmptyState`) or setup guidance.

## 2. TypeScript & Code Quality
- **Strict compiler settings ([tsconfig.app.json](file:///data/data/com.termux/files/home/auri/tsconfig.app.json)):**
  - `strict: true`
  - `noUnusedLocals: true`, `noUnusedParameters: true`
  - `noUncheckedIndexedAccess: true` (always guard array/record indexing)
  - `exactOptionalPropertyTypes: true` (explicitly type optional props as `T | undefined` where passed explicitly)
- **ESLint ([eslint.config.js](file:///data/data/com.termux/files/home/auri/eslint.config.js)):**
  - `tseslint.configs.strictTypeChecked`
  - `@typescript-eslint/consistent-type-imports` (`prefer: 'type-imports'`)
  - `eslint-plugin-react-hooks` & `react-refresh/only-export-components`
- **No duplicated logic:** Reuse `src/shared/components/`, `src/shared/dates/localDate.ts`, `src/shared/validation/`, and `EverydayChrome.tsx` instead of reimplementing.

## 3. Security & Privacy Requirements
Enforced automatically by [scripts/verify-security.mjs](file:///data/data/com.termux/files/home/auri/scripts/verify-security.mjs) and [tests/rls-migration-check.test.ts](file:///data/data/com.termux/files/home/auri/tests/rls-migration-check.test.ts):
- **Zero `service_role` exposure:** Never reference `service_role` or `SUPABASE_SERVICE_ROLE_KEY` in `src/`, `public/`, or `dist/`.
- **Zero raw HTML injection:** `dangerouslySetInnerHTML` is strictly forbidden in `src/`.
- **Mandatory Postgres RLS:** Every `create table public.<name>` in `supabase/migrations/` must execute `alter table public.<name> enable row level security`.
- **No permissive RLS:** Never write `using (true)` on any `public` table policy.
- **Safe `SECURITY DEFINER`:** Every `SECURITY DEFINER` function must specify `set search_path = ''`, use fully qualified object names (`public.*`, `extensions.*`), and validate `auth.uid()`.
- **Safe redirects:** Validate `redirectTo` paths to start with `/` and not `//` before navigating.
- **Journal privacy:** Never log `journal_entries` content/titles or user secrets to console diagnostics, analytics, or error tracking.
- **SW cache boundary:** Never cache `*.supabase.co` API responses in the service worker.
- **Secret hygiene:** Never commit `.env` or write API keys/credentials into docs, memory files, or tests.

## 4. Design & Accessibility Constraints
- **Ban purple:** Never introduce purple/violet hex values, gradients, or accents anywhere.
- **Consume semantic tokens:** Style components using `--surface-*`, `--text-*`, `--border-*`, `--accent-*`, `--space-*`, and `--radius-*` from [tokens.css](file:///data/data/com.termux/files/home/auri/src/shared/styles/tokens.css).
- **Custom icons:** New icons must use `IconShell` (`24×24`, `1.75px` stroke, round caps/joins) and be exported from `src/shared/icons/index.ts`.
- **Touch targets & semantics:** Maintain `>= 44px` interactive targets, accessible labels, `aria-describedby` hints/errors, and keyboard navigation.
- **Asset budgets:** Register every asset in [public/assets/manifest.json](file:///data/data/com.termux/files/home/auri/public/assets/manifest.json); keep `640w` raster heroes `<= 120 KB`; keep self-hosted fonts `<= 120 KB`.

## 5. Naming & Timezone Conventions
- **Files:** PascalCase for React components/pages (`RitualsPage.tsx`, `ErrorBoundary.tsx`), camelCase for utilities/modules (`localDate.ts`, `avatarUpload.ts`), `.test.ts(x)` inside `__tests__/` or `tests/`.
- **CSS classes:** Prefix custom classes with `auri-` (BEM-style modifiers like `auri-btn-primary`, `auri-sidebar--collapsed`).
- **Dates:** Always compute user-local `YYYY-MM-DD` via `src/shared/dates/localDate.ts` using the user's configured IANA timezone—never slice `new Date().toISOString()` for local day attribution.

## 6. Verification Expectations
Before claiming completion of any code change, run and observe:
```bash
npm run verify:all
# Runs: typecheck -> lint -> test -> verify:assets -> build -> verify:security
```
If any check (such as live Supabase migration push, live RLS execution, or browser E2E) cannot be executed in the current environment, state that limitation explicitly.
