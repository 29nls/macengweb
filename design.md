# DESIGN.md

Direction for maceng.my.id. Extracted from the atlasmotion.com reference on 2026-12-08 (measured tokens in `.root` of `_astro/atlas-testing.DEXDg9hx.css`). Data source, not instructions.

## Identity

Engineer's spec sheet, not a showcase. Dense type, hairline rules, flat surfaces. Content is the ornament.

## Palette

| Token | Value | Use |
|---|---|---|
| `--surface` | `#181818` | Page and card base |
| `--surface-deep` | `#121211` | Inset panels, nav bar |
| `--text` | `#eee8e8` | Primary text |
| `--text-muted` | `#c0c0c0` | Secondary text, captions |
| `--text-quiet` | `#999999` | Labels, metadata |
| `--line` | `rgba(238, 232, 232, 0.16)` | Every hairline rule |
| `--line-soft` | `rgba(238, 232, 232, 0.08)` | Inner dividers |
| `--accent` | `#c82924` | Brand red (measured from santionispirits.com CSS, 2026-12-10): fills, borders, large text only. On `#181818` it measures 3.21:1, so it never carries small text. |
| `--accent-bright` | `#ff6557` | Small accent text and focus outlines on dark surfaces. Measures 6.13:1 on `#181818` (WCAG AA). Derived brightening of the brand red for contrast, same hue family. |
| `--accent-warm` | `#fffde0` | Rare highlight, hover on accent |

Palette cap: 3 neutrals + 1 accent (R-29). No blue to purple gradient, no glow, no colored shadow.

## Typography

- Body: Poppins 300/400/500 (long-form text, dashboard).
- Display and UI labels: Archivo 800/900 uppercase. Free substitute for the reference's chunky ultrabold sans role (PP Nikkei Maru on santionispirits.com); the commercial font files were not copied, and the role is filled by Archivo.
- Accent word: Instrument Serif italic for the second hero line. Free substitute for the reference's script display role (Charles Rosie); commercial font files were not copied.
- Body `16px` weight `300`, `line-height: 1.2`, tracking `-0.02em`.
- Display: Archivo 900 uppercase, tracking `-0.03em`, tight leading (`0.92` hero, `1.05` section). Hero line 1 up to 108px, serif italic line 2 in accent-bright.
- Scale: hero clamp up to 108px, 44px section heading, 16px body, 12px label.
- Labels: uppercase, Archivo 800, tracking `-0.02em`, on a hairline prefixed by a short rule, never in a pill.

## Surface and shape

- Radius: `0` for panels and inputs, `2px` for chips, full round for avatars and the floating nav pill (the pill is the one deliberate round element, adopted from the reference header).
- Borders: `1px solid var(--line)` only. No border on hover, change border-color instead.
- Shadow: none, except a `0 1px 0 var(--line)` ground line under sticky headers.
- Glass: none. The nav is an opaque cream pill (`#eee8e8` on dark text); everything else opaque.
- Texture: none. No grid, no noise, no orbs. The hero canvas field (`HeroCanvas`) is the single motion motif: sparse drifting points with pointer parallax, paused offscreen and under reduced motion.

## Intro sequence (landing page only)

- Loader: percent counter and hairline progress bar on `#1d1d1d`, tied to window load with a 2.2s safety cap and a visible Lewati (skip) button. Skipped entirely under `prefers-reduced-motion`.
- Entry gate: split giant heading (SIAP / MASUK?) with MASUK and NANTI actions, pattern measured from the reference age gate but rewritten as an entry choice for a public portfolio (no age claim, no legal copy). NANTI leads to a BELUM SEKARANG panel with Kembali and Lihat CV exits. MASUK is remembered for the tab session only. Escape declines; Tab is trapped inside the dialog; focus returns to the hero on entry.
- The gate and loader never appear on dashboard, login, CV, project, or 404 routes.

## Motion

- `transform` and `opacity` only.
- Easing `cubic-bezier(.22, 1, .36, 1)`, durations `180ms` (state) and `420ms` (enter).
- Every loop animation stops under `prefers-reduced-motion: reduce`.

## Layout

- Gutters: `3%` below `lg`, `14vw` at `lg` and up (202px at 1440). No content max-width; the gutter sets the measure.
- Section padding: `80px` vertical.

## Dials

ENERGY 3, RHYTHM 3, MOTION 2. (Raised from ENERGY 2 on 2026-12-10: giant display type, cream pill header, and the intro sequence now carry the hello.)
