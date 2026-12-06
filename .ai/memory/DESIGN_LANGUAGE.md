# AURI — Design Language

## Visual Philosophy
**Earthy cozy, atmospheric, modern fantasy** — a hand-bound field journal, a greenhouse at dusk, a wooden game box with crisp typography.

- Warm paper/stone surfaces (`ivory`, `cream`, `parchment`, `beige`) instead of stark white or dark-mode neon.
- Deep botanical forest green (`#2F4A36`) for primary actions and focus rings; warm terracotta (`#A4532F`), muted olive (`#7A7A45`), and ochre amber (`#C08A3E`) for pillar tags and highlights.
- Tonal layering (`--surface-base`, `--surface-raised`, `--surface-sunken`) with subtle 1px borders (`--border-subtle`) preferred over heavy drop shadows; a single soft floating shadow (`--shadow-floating`) reserved for dialogs/modals.
- Honest, calm tone: no streak-guilt counters, no red alarm badges where unnecessary, no fake sample metrics.

## Color Palette (`src/shared/styles/tokens.css`)
Components consume **semantic tokens only**, mapped to the raw palette:

| Semantic / Palette | Hex | Role |
|---|---|---|
| `--palette-ivory` / `--surface-base` | `#F7F2E8` | Page canvas & input backgrounds |
| `--palette-cream` / `--surface-raised` | `#EFE6D2` | Cards, sidebar, bottom nav |
| `--palette-parchment` / `--surface-sunken` | `#E6D9BC` | Hover states, subtle inset surfaces |
| `--palette-beige` / `--border-subtle` | `#D6C7A8` | Card borders, dividers, chart baselines |
| `--palette-stone` / `--border-strong` | `#A89C88` | Input borders |
| `--palette-charcoal` / `--text-primary` | `#2B2925` | Body copy (13.01:1 on ivory) |
| `--palette-bark` / `--text-heading` | `#4A3326` | Serif headings & Play deep accent |
| `--palette-ink-muted` / `--text-secondary` | `#5C5348` | Muted labels, hints (6.76:1 on ivory) |
| `--palette-forest` / `--accent-primary` | `#2F4A36` | Primary buttons, active nav, focus rings, Companion pillar |
| `--palette-sage` / `--accent-primary-soft` | `#8FA382` | Non-text fills & large graphics only (2.44:1 on ivory) |
| `--palette-moss` / `--state-success` | `#5E6B3A` | Completion dots, sleep bars, success states |
| `--palette-olive` / `--accent-everyday` | `#7A7A45` | Everyday pillar accent |
| `--palette-sienna` / `--accent-play` | `#A4532F` | Play pillar accent |
| `--palette-amber` / `--accent-sparks` | `#C08A3E` | Sparks / warm highlights (non-text/large graphics) |
| `--palette-brick` / `--state-danger` | `#9A3B2E` | Destructive actions, errors, high-priority badges |

## Typography (`src/shared/styles/fonts.css`, `tokens.css`)
- **Headings (`h1`–`h3`, `.auri-serif`):** `Fraunces Variable` (SIL OFL, `35.8 KB` WOFF2, weight `500`, tight heading leading `1.2`).
- **Interface & body:** `Instrument Sans Variable` (SIL OFL, normal `29.4 KB` + italic `31.1 KB` WOFF2, leading `1.5`, journal prose `1.65`).
- **Self-hosted font payload:** `96.2 KB` total (budget `<= 120 KB`), preloaded in `index.html` with `font-display: swap`.
- **Numerals:** Timers, counts, AURI IDs, and stats use `.auri-tabular` (`font-variant-numeric: tabular-nums`).
- **Reading measure:** Journal & Profile constrain width to `--measure-reading` (`720px`); dashboards use `--measure-dashboard` (`1280px`).

## Spacing & Shape
- **4px base grid:** `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-6` (`24px`), `--space-8` (`32px`), `--space-12` (`48px`), `--space-16` (`64px`), `--space-24` (`96px`).
- **Radii:** `--radius-sm` (`4px` inputs/badges), `--radius-md` (`8px` buttons/nav links), `--radius-lg` (`12px` cards/dialogs), `--radius-round` (`9999px` pills/chips/avatars).

## Components & Iconography
- **Shared primitives (`src/shared/components/`):** `Button` (`primary`, `secondary`, `ghost`, `danger`, `min-height: 44px`), `Field` / `TextInput` / `SelectInput` / `TextArea`, `Dialog` (Radix Dialog), `Skeleton`, `InlineFeedback`, `EmptyState`, `Avatar` (12 nature/hearth presets or uploaded square), `ErrorBoundary`.
- **Custom SVG icons (`src/shared/icons/`):** 39 components (`5` outlined/filled nav + `6` Everyday + `28` UI) built on `IconShell` (`24×24` viewBox, `1.75px` stroke, round caps & joins). *(Note: `docs/DESIGN_SYSTEM.md` states 38, while `src/shared/icons/index.ts` exports 39.)*
- **Nyri character language (`docs/NYRI.md`):** Soft pebble-rounded hearth-and-moss creature with three signature features (twin leaf-cupped ears, sienna forehead seed-mark, curled lantern-tuft tail), 6 canonical anchor points on `240×240`, and 7 modular expression layers.

## Animation Principles
- **Timing tokens:** `--ease-standard: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-exit: cubic-bezier(0.4, 0, 1, 1)`, durations `120ms` / `200ms` / `340ms`.
- Subtle micro-interactions only (button press `scale(0.98)`, bottom-nav `layoutId` pill indicator, skeleton shimmer).
- Respects `prefers-reduced-motion: reduce` in CSS and `<MotionConfig reducedMotion="user">` in `AppLayout` *(wiring user override setting is still pending — see `BUGS_AND_ISSUES.md`)*.

## Responsive Design & Accessibility
- **Breakpoints:** Mobile `<600px`, Tablet `600px–1023px` (bottom nav, 6-col avatar grid), Desktop `>=1024px` (collapsible sticky sidebar `248px`/`72px`, 2-column Home grid).
- **Touch targets:** Buttons and nav links maintain `>=44px` height (`48px` on bottom nav).
- **Focus & ARIA:** High-contrast `2px solid #2F4A36` `:focus-visible` outline (`2px` offset), `Skip to content` link, `aria-describedby` error/hint wiring, `role="alert"` / `role="status"` feedback, and Radix focus trapping in dialogs.
- **Contrast:** All text tokens verified at WCAG AA or AAA in `docs/DESIGN_SYSTEM.md`; `sage` and `amber` restricted to non-text fills and large graphics.

## Explicitly Rejected Design Patterns
- **Purple anywhere:** Strictly banned in palette, gradients, illustrations, and accents.
- **Generic AI slop:** No glowing neon cards, purple/blue gradients, gradient text, emoji badges, "New ✨" pills, glossy blobs, or hyper-corporate motivational copy.
- **Punitive habit mechanics:** No red "streak broken" warnings or guilt-inducing counters.
- **Third-party generic icon packs** in core UI where custom `24×24` 1.75px stroke icons belong.
