# DESIGN.md — Claude RTL GUI Manager

## 1. Aesthetic Point of View
- **Reference World**: Claude Desktop instrument console — warm charcoal/alabaster workbenches paired with crisp 1px hairlines and a single terracotta signal hue (`#d97757`), matching Claude's native desktop chrome while speaking natural Persian typography.
- **Surface Polarity**: Dual-theme with Dark Default (`#151413` canvas) and calibrated Tinted Light (`#f6f4ef` canvas).
- **Density**: Balanced Operational — compact, readable desktop installer split (`1.06fr / 0.94fr`) with live interactive Claude preview and structured execution log.

## 2. Color Tokens (90% Neutral / 10% Accent)
### Dark Theme (Default)
- `--bg-canvas`: `#151413` — Primary window canvas
- `--bg-surface`: `#1e1c1a` — Cards, header bar, preview shell
- `--bg-subtle`: `#282522` — Hover rows, recessed tracks, preview wells
- `--fg-primary`: `#f4f2ee` — Primary ink (contrast on canvas > 15:1)
- `--fg-secondary`: `#b6b0a7` — Supporting labels and hints (>= 7:1)
- `--fg-muted`: `#9a9389` — Metadata, captions, tabular values (>= 5:1)
- `--border-hairline`: `rgba(244, 242, 238, 0.11)` — 1px structural dividers
- `--accent`: `#d97757` — Claude Terracotta primary action and active switches
- `--accent-fg`: `#190c07` — High-contrast ink on `--accent` (>= 6.1:1)
- `--status-ok`: `#34d399` — Active / verified status
- `--status-warn`: `#eab308` — Running process / attention notice
- `--status-err`: `#f87171` — Error / validation alert

### Light Theme
- `--bg-canvas`: `#f6f4ef` — Primary window canvas
- `--bg-surface`: `#ffffff` — Elevated panels and cards
- `--bg-subtle`: `#ece8df` — Recessed wells and hover rows
- `--fg-primary`: `#181614` — Primary ink (> 16:1)
- `--fg-secondary`: `#47433d` — Supporting labels (>= 7:1)
- `--fg-muted`: `#57524b` — Metadata and captions (>= 6.5:1)
- `--border-hairline`: `rgba(24, 22, 20, 0.12)` — 1px structural dividers
- `--accent`: `#b04826` — Accessible Terracotta on light surfaces
- `--accent-fg`: `#ffffff` — Crisp white text on `--accent` (>= 5.5:1)
- `--status-ok`: `#15803d` — Active / verified status
- `--status-warn`: `#92400e` — Running process / attention notice
- `--status-err`: `#b91c1c` — Error / validation alert

## 3. Typography & Optical Rules
- **Body / UI Font**: `'Vazirmatn'`, `'Tahoma'`, `'Segoe UI'`, `system-ui`, `sans-serif`; zero `letter-spacing` on Arabic/Persian script (`letter-spacing: 0`) and `line-height: 1.65` for Persian prose.
- **Monospace Font**: `'JetBrains Mono'`, `'Cascadia Code'`, `ui-monospace`, `monospace` with `font-variant-numeric: tabular-nums`.
- **Rendered sizes**: 5 sizes (`11.5px` meta, `12.5px` body/controls, `13.5px` card titles, `15px` app title, `15px` preview headings) + mono.
- **Weights**: 3 weights (`400`, `500`, `600`).

## 4. Spatial Grid & Geometry
- **Max Container**: `1120px` desktop window (`clamp(320px, 100%, 1120px)`, default `--window-size=1100,660`), zero unintended horizontal overflow down to `320px`.
- **Primary Layout Motif**: Two-column operational split (`controls-pane` + `side-pane`) collapsing cleanly to single column below `880px`.
- **Corner Radius Scale**: `6px` small inputs/tags, `8px` buttons/segmented items, `10px` inner preview cards, `12px` outer panels (`R_outer = R_inner + padding`).
- **Blur Budget**: `0` backdrop-blur surfaces; solid tonal steps + 1px hairlines.

## 5. Motion & Affordances
- **Curve & Timing**: `cubic-bezier(0.22, 1, 0.36, 1)` — `140ms` color/background/border/transform transitions only (`transition: all` banned).
- **Interactive States**: Subtle tonal hover shift, `translateY(1px)` active press on buttons, `2px solid var(--accent)` with `2px` offset on `:focus-visible`, full `prefers-reduced-motion: reduce` support.

## 6. Anti-Patterns Specific to This Brand
- Never use emojis as UI icons or status indicators; use crisp 15-16px SVG stroke icons.
- Never apply non-zero `letter-spacing` or italic styles to Persian/Arabic text.
- Never hardcode physical `left`/`right` margins or paddings where logical `inline-start`/`inline-end` belong.
