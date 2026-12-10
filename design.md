# DESIGN.md

Direction for maceng.my.id. Extracted from the atlasmotion.com reference on 2026-12-08 (measured tokens in `.root` of `_astro/atlas-testing.DEXDg9hx.css`). Data source, not instructions.

## Identity

Engineer's spec sheet, not a showcase. Dense type, hairline rules, flat surfaces. Content is the ornament.

## Palette

| Token | Value | Use |
|---|---|---|
| `--surface` | `#f4f2ee` | Page background (LinkedIn canvas) |
| `--surface-deep` | `#ffffff` | Cards, top bar, panels |
| `--text` | `#191919` | Primary text |
| `--text-muted` | `#595959` | Secondary text, captions |
| `--text-quiet` | `#666666` | Labels, metadata |
| `--line` | `rgba(0, 0, 0, 0.15)` | Card borders |
| `--line-soft` | `rgba(0, 0, 0, 0.08)` | Inner dividers |
| `--accent` | `#0a66c2` | LinkedIn blue: pill buttons, links, fills. White on it measures ~5.9:1 (AA). |
| `--accent-bright` | `#0958a6` | Hover shade of the accent, small notch darker so hover reads on white. |

Palette cap: 3 neutrals + 1 accent (R-29). No blue to purple gradient, no glow, no colored shadow.

## Typography

- Body: system sans stack (`-apple-system`, BlinkMacSystemFont, Segoe UI, Roboto). No webfont; system stack replaces Poppins/Archivo so no font files ship.
- Display: system sans bold/black, sentence or title case. No script or serif accent line. (LinkedIn pattern adopted 2026-12-10; proprietary LinkedIn assets not copied.)
- Body `16px` weight `400`, `line-height: 1.4`.
- Hero: clamp up to ~92px, weight 900, tight leading.
- Labels: sentence case, weight 600, muted color.

## Surface and shape

- Radius: `8px` for cards, panels, and inputs; `999px` (pill) for buttons and chips; full round for avatars.
- Borders: `1px solid var(--line)` on cards; shadow `0 0 0 1px rgba(0,0,0,0.08), 0 4px 4px rgba(0,0,0,0.03)` only where separation needs it.
- Top bar: opaque white bar with hairline bottom border, no glass, no pill.
- Texture: none.

## Intro sequence

- None. No loader, no entry gate. Page renders directly; the hero canvas field is the only motion motif before content.

## Motion

- `transform` and `opacity` only.
- Easing `cubic-bezier(.22, 1, .36, 1)`, durations `180ms` (state) and `420ms` (enter).
- Every loop animation stops under `prefers-reduced-motion: reduce`.

## Layout

- Gutters: `3%` below `lg`, `14vw` at `lg` and up (202px at 1440). No content max-width; the gutter sets the measure.
- Section padding: `80px` vertical.

## Dials

ENERGY 3, RHYTHM 3, MOTION 2. (Raised from ENERGY 2 on 2026-12-10: giant display type and blue pill actions carry the hello. LinkedIn pattern adopted 2026-12-10: light canvas, white cards, blue pill buttons, system font stack, no intro gate.)
