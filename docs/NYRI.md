# Nyri — Character Design Sheet & Architecture Notes

## Concept & Silhouette
Nyri is an original hearth-and-moss sanctuary creature created specifically for AURI. Rather than resembling an existing species mascot, Nyri combines soft, pebble-rounded proportions with quiet botanical details so it feels calm, approachable, and at home in a hand-bound field journal.

### Three Signature Features
1. **Twin leaf-cupped ears** — broad, gently tapered ears with a subtle notch and warm inner-vein highlight.
2. **Forehead seed-mark** — a small sienna-amber diamond mark centered above the eyes.
3. **Curled lantern-tuft tail** — a thick, rounded tail that curls gently around the body with a cream-tipped tuft.

## Color Mapping (AURI Palette Only)
| Part | Token | Hex |
|---|---|---|
| Primary coat | `moss` / `sage` blend | `#6B7A47` / `#8FA382` |
| Coat outline & shadows | `forest` | `#2F4A36` |
| Belly & muzzle patch | `cream` / `parchment` | `#EFE6D2` / `#E6D9BC` |
| Inner ear & tail tip | `amber` tint | `#C08A3E` |
| Forehead seed-mark & pads | `sienna` | `#A4532F` |
| Eyes, brows, mouth | `charcoal` | `#2B2925` |
| Eye catchlight | `ivory` | `#F7F2E8` |

## Accessory Anchor Points
Every accessory SVG attaches to one of six normalized coordinates on Nyri's `240 × 240` canonical viewBox:
- `head-crown`: `(120, 44)` — leaf crowns, small hats, ribbon ties
- `left-ear-base`: `(82, 62)` — pressed flowers, small clips
- `neck-collar`: `(120, 146)` — woven scarves, bell charms, neckerchiefs
- `back-satchel`: `(166, 152)` — field satchels, rolled maps
- `paw-prop`: `(76, 184)` — brass lanterns, teacups, small stones
- `companion-side`: `(188, 192)` — grounded companions (sprouting pot, warm candle)

## Modular Expression Layers
Expressions swap only the eye, brow, mouth, and ear-tilt SVG groups:
- `neutral`: calm rounded eyes with soft catchlight, gentle closed mouth
- `content`: relaxed upward-curved closed eyes, warm small smile
- `happy`: bright arched eyes, open cheerful smile, lifted ears
- `curious`: slightly tilted head/ear, asymmetric brow raise, small oval mouth
- `sleepy`: lowered heavy eyelids, tiny peaceful mouth, relaxed ear droop
- `surprised`: widened eyes with centered pupils, raised brows, rounded mouth
- `playful`: cheeky wink/sparkle-eye curve, tilted ear, mischievous grin

## Scale Readability
Verified at `48px` (navigation/notifications), `96px` (Home tile), and `256px` (Companion stage) in `/assets/companion/nyri-design-sheet.svg`.
