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
| `--accent` | `#f65893` | One active state or one key action per view |
| `--accent-warm` | `#fffde0` | Rare highlight, hover on accent |

Palette cap: 3 neutrals + 1 accent (R-29). No blue to purple gradient, no glow, no colored shadow.

## Typography

- Family: one tight geometric sans (Poppins, weights 300/400/500). No second display face.
- Body `16px` weight `300`, `line-height: 1.2`, tracking `-0.02em`.
- Display: weight `500`, tracking `-0.03em`, tight leading (`0.92` hero, `1.05` section).
- Scale: 64px hero, 44px section heading, 16px body, 12px label.
- Labels: uppercase, weight `500`, tracking `-0.02em`, on a hairline prefixed by a short rule, never in a pill.

## Surface and shape

- Radius: `0` for panels and inputs, `2px` for chips, full round only for avatars.
- Borders: `1px solid var(--line)` only. No border on hover, change border-color instead.
- Shadow: none, except a `0 1px 0 var(--line)` ground line under sticky headers.
- Glass: at most one element per page (the fixed nav). Everything else opaque.
- Texture: none. No grid, no noise, no orbs.

## Motion

- `transform` and `opacity` only.
- Easing `cubic-bezier(.22, 1, .36, 1)`, durations `180ms` (state) and `420ms` (enter).
- Every loop animation stops under `prefers-reduced-motion: reduce`.

## Layout

- Gutters: `3%` below `lg`, `14vw` at `lg` and up (202px at 1440). No content max-width; the gutter sets the measure.
- Section padding: `80px` vertical.

## Dials

ENERGY 2, RHYTHM 3, MOTION 2.
