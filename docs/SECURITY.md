# AURI — Security Architecture

This document records security controls and the threats they mitigate. No external security audit has been performed.

## Trust Boundaries
1. **Browser client:** Untrusted for currency amounts, reward eligibility, achievement/memory unlocks, multiplayer card draw piles, and cross-user lookups.
2. **Postgres RLS:** Enabled on every table in `public`. Owner-scoped tables enforce `user_id = auth.uid()` in both `using` and `with check`. Definition tables allow authenticated read-only access. `uno_decks` has zero client access.
3. **Privileged server logic:** Runs in Supabase Edge Functions or `SECURITY DEFINER` functions using `set search_path = ''`, explicit schema qualification, and explicit `auth.uid()` checks.
4. **Secret isolation:** The Supabase `service_role` key never exists in `src/`, `public/`, or `dist/`. Verified in CI via `npm run verify:security`.
5. **Journal privacy:** Journal entries are owner-scoped via RLS and never logged to analytics, console diagnostics, or error tracking.
6. **PWA cache policy:** Workbox precaches static shell/assets only and uses `NetworkOnly` for all Supabase API origins so authenticated data is never cached in the service worker.
7. **XSS prevention:** User-written Markdown/JSON content is sanitized without raw HTML injection (`dangerouslySetInnerHTML` is disallowed by `verify:security`).
