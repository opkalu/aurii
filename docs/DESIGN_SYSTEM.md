# AURI — Design System

Direction: **earthy cozy, atmospheric, modern fantasy** — a hand-bound field journal, a greenhouse at dusk, a wooden game box with crisp typography. Purple is banned everywhere.

## 1. Typography & Font Licenses

| Role | Family | License | Subset & Format | Size |
|---|---|---|---|---|
| Editorial headings (`h1`–`h3`) | Fraunces Variable (`@fontsource-variable/fraunces`) | SIL Open Font License 1.1 (OFL) | Latin variable (`wght`), WOFF2 | 35.8 KB |
| Interface & body text | Instrument Sans Variable (`@fontsource-variable/instrument-sans`) | SIL Open Font License 1.1 (OFL) | Latin variable (`wght` normal + italic), WOFF2 | 29.4 KB + 31.1 KB |

- Total self-hosted font payload: **96.2 KB** (under the 120 KB budget).
- `font-display: swap` enabled on all `@font-face` rules; normal weights preloaded in `index.html`.
- Numerals in timers, balances, and statistics use `font-variant-numeric: tabular-nums`.

## 2. WCAG AA Contrast Verification

Calculated directly from sRGB relative luminance against Section 4.1 hex values:

| Foreground | Background | Ratio | Status |
|---|---|---|---|
| `charcoal` (`#2B2925`) | `ivory` (`#F7F2E8`) | 13.01:1 | Pass (AAA) |
| `charcoal` (`#2B2925`) | `cream` (`#EFE6D2`) | 11.70:1 | Pass (AAA) |
| `charcoal` (`#2B2925`) | `parchment` (`#E6D9BC`) | 10.38:1 | Pass (AAA) |
| `bark` (`#4A3326`) | `ivory` (`#F7F2E8`) | 10.50:1 | Pass (AAA) |
| `bark` (`#4A3326`) | `parchment` (`#E6D9BC`) | 8.38:1 | Pass (AAA) |
| `ink-muted` (`#5C5348`) | `ivory` (`#F7F2E8`) | 6.76:1 | Pass (AA) |
| `ink-muted` (`#5C5348`) | `cream` (`#EFE6D2`) | 6.07:1 | Pass (AA) |
| `ivory` (`#F7F2E8`) | `forest` (`#2F4A36`) | 8.74:1 | Pass (AAA) |
| `sienna` (`#A4532F`) | `ivory` (`#F7F2E8`) | 4.88:1 | Pass (AA) |
| `brick` (`#9A3B2E`) | `ivory` (`#F7F2E8`) | 6.19:1 | Pass (AA) |
| `moss` (`#5E6B3A`) | `ivory` (`#F7F2E8`) | 5.17:1 | Pass (AA) |
| `sage` (`#8FA382`) | `ivory` (`#F7F2E8`) | 2.44:1 | Non-text fills & large graphics only |
| `amber` (`#C08A3E`) | `ivory` (`#F7F2E8`) | 2.71:1 | Non-text fills & large graphics only |

## 3. Asset Inventory

| Group | Asset(s) | Format | Status |
|---|---|---|---|
| Brand | Wordmark, symbol mark, favicon, maskable 192/512, Apple touch, monochrome icon | SVG + PNG | Complete (Phase 1) |
| Destination benchmark | Everyday morning windowsill (`everyday.overview.hero`) | Authored SVG -> AVIF & WebP (`640w`, `1280w`) | Complete (Phase 1) |
| Everyday sub-tool scenes | Rituals, Focus, Journal, Sleep, Planner, Statistics | Authored SVG -> AVIF & WebP (`640w`, `1280w`) | Complete (Phase 3) |
| Remaining destination scenes | Companion, Play, Chess, Card table | Authored SVG -> AVIF & WebP | Not started (Phases 4–6) |
| Nyri design sheet | Front, 3/4, 7 expressions, anchor points, 48/96/160px scale tests | Layered SVG | Complete (Phase 1) |
| Nyri runtime & accessories | Modular renderer + 12+ accessories | Layered SVG | Not started (Phase 4) |
| Sanctuary | 3 environments + 24+ placement items | Layered SVG | Not started (Phase 4) |
| Memories & Achievements | 10+ memory vignettes, 20+ category badges | SVG | Not started (Phases 4–5) |
| Play art | Original Chess set & boards, card back/faces/table, 3 minigames | SVG | Not started (Phase 6) |
| Empty states & Avatars | 7 empty-state spots (`rituals`, `tasks`, `offline`, `journal`, `sleep`, `focus`, `statistics`), 12 default SVG avatars | SVG | Partial (Phase 2–3 Complete; remaining Play/Companion empty states in Phases 4–6) |
| Custom icons (`src/shared/icons/`) | 38 icons (5 nav outlined+filled + 33 Everyday/UI) | React SVG components | Partial (38 icons Complete; remaining Play/Companion icons added as features land) |
| Audio | Procedural Web Audio soundscapes (`rain`, `forest`, `hearth`, `river`) & Focus chime | Web Audio API | Partial (Phase 3 Everyday Complete; Companion/Play audio in Phases 4–6) |
