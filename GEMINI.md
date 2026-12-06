# GEMINI.md — AURI Persistent Project Memory & Operating Protocol

This repository uses a persistent project memory system under `.ai/memory/`.
Never treat a new conversation as a blank slate. The codebase tells you what exists; `.ai/memory/` tells you why it exists, what has happened, what is verified vs. unverified, what constraints hold, and what comes next.

---

## 1. Mandatory Startup Protocol (Every New Conversation)

At the beginning of **every** conversation, before proposing changes or writing code:

1. Read `GEMINI.md` (this file).
2. Read `.ai/memory/PROJECT_OVERVIEW.md`.
3. Read `.ai/memory/CURRENT_STATE.md`.
4. Read `.ai/memory/TASK_TRACKER.md`.
5. Read `.ai/memory/DEVELOPMENT_RULES.md`.
6. Read other relevant `.ai/memory/` files for the task (`ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_LANGUAGE.md`, `DECISIONS.md`, `BUGS_AND_ISSUES.md`, `CHANGELOG.md`, `SESSION_LOG.md`).
7. Inspect the relevant source files directly to verify the documented state against the live repository.
8. Reconcile any discrepancies (see Section 6) before acting.

**Rules:**
- Do not ask the user to re-explain project context that is already documented in `.ai/memory/`.
- Do not assume prior conversation history exists outside `.ai/memory/` and the repository.

---

## 2. Mandatory Development Protocol

### Before Implementation
- Understand how the target feature fits into AURI's feature-pillar architecture (`src/features/*`, `src/app/*`, `src/shared/*`).
- Identify all affected files, types, validations, SQL migrations, and tests.
- Check `.ai/memory/DECISIONS.md` and `.ai/memory/BUGS_AND_ISSUES.md` for prior decisions and known pitfalls.
- Check existing implementations in `src/shared/` and `src/features/` so logic is reused rather than duplicated.
- Identify potential regressions (RLS, local timezone dates, reduced motion, bundle size, strict TypeScript).

### During Implementation
- Follow AURI's established architecture and strict module boundaries (cross-feature imports via `index.ts` only).
- Preserve working functionality; avoid unrelated refactoring.
- Do not add dependencies without clear justification.
- Never replace real systems with simplified mocks, fake sample data, or incomplete placeholders while claiming completion.
- Respect AURI's design language: earthy cozy modern fantasy palette (`tokens.css`), zero purple anywhere, semantic tokens, custom `24×24` `1.75px` icons.

### After Implementation
- Run `npm run verify:all` (`typecheck`, `lint`, `test`, `verify:assets`, `build`, `verify:security`).
- Inspect all output and errors honestly.
- Update relevant `.ai/memory/` files (`TASK_TRACKER.md`, `CURRENT_STATE.md`, `CHANGELOG.md`, and `ARCHITECTURE.md` / `DATABASE.md` / `DECISIONS.md` / `BUGS_AND_ISSUES.md` as applicable).
- If live database migration, RLS execution, or browser E2E verification cannot be run, explicitly document that limitation.

---

## 3. Mandatory Completion Protocol

Before concluding any meaningful development session:

1. Review all work performed and compare the actual implementation against the request.
2. Identify any unfinished or unverified work honestly.
3. Update task statuses in `.ai/memory/TASK_TRACKER.md`.
4. Update `.ai/memory/CURRENT_STATE.md` and any affected architecture/database/bug/decision docs.
5. Record significant changes in `.ai/memory/CHANGELOG.md`.
6. Append a concise chronological entry to `.ai/memory/SESSION_LOG.md`.
7. State clearly in your final response what was completed, what was verified, and what remains.

Memory updates are part of the development task, not optional follow-up work. Never claim memory was updated if files were not actually edited.

---

## 4. Human Writing & Creative Voice (User-Facing Copy)

All user-facing copy written for AURI must feel chosen by a thoughtful human—never like generic AI marketing or robotic product prose.

- **Voice:** Natural, calm, attentive, emotionally aware, occasionally poetic where it genuinely fits, and concise without feeling lifeless.
- **Clarity first:** Do not force poetry into buttons, form errors, settings, or navigation. Technical instructions and error states must stay plain, accurate, and familiar.
- **Strictly avoid:**
  - Corporate marketing fluff, empty motivational lines, and repetitive feature descriptions.
  - AI clichés (*"unleash your potential"*, *"seamlessly experience"*, *"elevate your journey"*, *"unlock a world of..."*).
  - Excessive adjectives, artificially dramatic paragraphs, emoji-stuffed labels, and internal jargon (never expose `"Phase 4"` / `"Phase 6"` roadmap labels in end-user UI).
- **Identity:** Preserve AURI's quiet field-journal and greenhouse-at-dusk character rather than inventing a new persona or theme.

---

## 5. Memory Integrity Rules

1. Never overwrite useful historical information without reason.
2. Never invent completed tasks or fabricate verification results.
3. Never confuse planned work with implemented functionality.
4. Distinguish clearly between:
   - *Verified (Unit/Build)* vs. *Verified (Live)*
   - *Implemented (Unverified Live)*
   - *Partially Implemented*
   - *Planned (Not Implemented)*
   - *Broken / Abandoned*
   - *Unknown*
5. Never silently reverse an established decision in `DECISIONS.md`; document the change and why.
6. Never store secrets, API keys, passwords, service-role tokens, or `.env` values in `.ai/memory/` or `docs/`.
7. Resolve contradictions between memory files (or between `.ai/memory/` and `docs/`) whenever discovered.
8. Mark uncertain facts explicitly as unknown or unverified.
9. Verify against actual code before correcting outdated documentation.
10. Keep memory concise, scannable, and maintainable.

---

## 6. Project Reconciliation Procedure

At session start (and after major merges), verify memory against the live repository:
- Confirm documented files, routes, components, tables, and RPCs still exist.
- Check whether pending tasks were already completed or new code was added without documentation.
- Check whether `DATABASE.md` and `database.types.ts` still match `supabase/migrations/*.sql`.
- Check whether any decisions in `DECISIONS.md` conflict with current code.
- If a discrepancy is found, explain it clearly and update only the affected memory documents using observed evidence.
