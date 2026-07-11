# Design System — Alberta Wildfire Tracker
The single source of truth for every visual decision. If a value isn't in this file, don't invent it — ask.

## Design concept
"Frosted glass over a foggy pine forest." A premium multi-page environmental analytics app: every panel is layered glass floating over a darkened forest background. Cinematic, moody, elegant — never bright. Numbers are the heroes; panels are quiet instrumentation.

NOT: a marketing site, a dashboard template, a generic AI gradient app.

## Color tokens (CSS variables — defined once in :root in style.css)
```css
:root {
    --bg: #0a0e14;                            /* base page color under the image */
    --bg-panel: rgba(20, 26, 36, 0.55);       /* darker fills (selects) */
    --glass: rgba(255, 255, 255, 0.10);       /* glass panel fill */
    --glass-border: rgba(255, 255, 255, 0.18);
    --ember: #ff5a1f;                         /* primary accent — fire */
    --ember-soft: rgba(255, 90, 31, 0.15);
    --amber: #ff9500;                         /* major fires, secondary warm */
    --forest: #4ade80;                        /* soft green — secondary data */
    --smoke: rgba(200, 205, 215, 0.65);       /* muted labels */
    --text: #eef1f5;
    --sidebar-bg: rgba(12, 16, 22, 0.85);     /* dark glass for map overlays + mobile sidebar */
}
```
Severity scale (map markers + legends): E = var(--ember) "Catastrophic", D = #ff9500 "Major", C = #ffbb00 "Significant", A/B = #ffd60a "Minor".
Never use raw hex values in component CSS when a variable exists.

## Typography
Light, airy, geometric — never bulky. No weight above 600 anywhere.
Import in base.html head:
```html
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```
- 'Poppins' (`--font-display` and `--font-body`) — everything except mono details. Big numbers stay LIGHT (300/400); headings 500; brand/buttons 600 max
- 'JetBrains Mono' 400 (`--font-mono`) — timestamps, eyebrows, data captions, table numbers
- NO other fonts. No visible system-font fallback.

## Type scale
- Dashboard hero title: Poppins 500, 3rem (other page titles 2.6rem)
- Year number: Poppins 300, 3rem
- Stat numbers: Poppins 400, 1.9rem
- Eyebrows / card headings: JetBrains Mono 500, 0.66–0.7rem, uppercase, letter-spacing 0.16em, var(--smoke)
- Body: Poppins 400, 0.82–0.9rem

## Glassmorphism recipe (every panel/card/sidebar)
```css
background: var(--glass);
backdrop-filter: blur(22px) saturate(130%);
-webkit-backdrop-filter: blur(22px) saturate(130%);
border: 1px solid var(--glass-border);
border-radius: 24px;
box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.10);
```
Pills use the same recipe with border-radius 999px. Map overlays (legend, layer button) use var(--sidebar-bg) instead of var(--glass) so they stay readable over bright satellite tiles.

## Background (all pages, on body::before, fixed)
Misty and readable, not near-black — the forest should be visible through the overlay.
```css
background:
    radial-gradient(700px 420px at 88% 4%, rgba(255, 90, 31, 0.09), transparent 70%),
    linear-gradient(135deg, rgba(26, 36, 30, 0.55), rgba(22, 28, 38, 0.64)),
    url('img/forest.jpg') center / cover no-repeat,
    linear-gradient(135deg, #17221b 0%, #141a24 60%, #1a1216 100%);
```
The image is local (static/img/forest.jpg). The final gradient is the fallback if it fails. A subtle grain overlay sits on body::after at 0.05 opacity. Do not add more glows or gradients.

## Sidebar (shared, every page)
Fixed left, 240px, full glass recipe. Top: the brand logo (static/img/logo.png — flame-in-map-pin, transparent PNG, 62px, ember drop-shadow so it floats on the glass) + "Alberta Wildfire" (Poppins 600) + "Intelligence" beneath (JetBrains Mono, uppercase, small, var(--smoke)). The same logo at 28px sits in the mobile topbar and serves as the favicon.
- Nav links: Inter 500, icon + label, radius 14px, 3px transparent left border
- Active: ember-tinted background, 3px var(--ember) left border, var(--ember) text
- Hover: glass lift (translateX 2px) + subtle glow
- Bottom: glass card with data credit + real "Download CSV" button → /api/fires
- Under 768px: collapses behind a top hamburger bar; the open sidebar uses var(--sidebar-bg) for contrast over content

## Icons
All icons are inline Lucide SVGs (lucide.dev): `fill="none" stroke="currentColor" stroke-width="2"`, sized 18–22px (15px ok for dense inline spots like insights). They inherit color from the parent, so tint via the `.ember-icon` / `.forest-icon` / `.amber-icon` wrapper classes. Set: flame (causes + fires KPI), layout-dashboard, map, bar-chart-3, info (nav); trees, triangle-alert, calendar (KPIs). NO emoji anywhere, NO icon fonts, NO image icons — the only image is the brand logo (static/img/logo.png).

## Motion (calm and expensive-feeling, never bouncy)
Everything respects prefers-reduced-motion — CSS animations die via the global reset; JS (countUp, Chart.js) checks matchMedia explicitly.
- Page load: `.glass-card` gets `.card-in` (fade + rise 12px, 500ms ease-out) with a 60ms stagger set in base.html (capped at 600ms)
- KPI numbers: `countUp(el, value)` (defined in base.html) — 0 → value over 1s, cubic ease-out, on load and every filter change
- Card hover: translateY(-3px), border rgba(255,255,255,0.28), deeper shadow — 200ms ease (one shared rule; don't add per-card hover rules)
- Nav links: ember gradient slides in from the left on hover (::before, 250ms)
- Charts: Chart.js default grow-from-baseline animation; sparklines stay `animation: false`
- Loading: `.skeleton` glass shimmer on KPI values, chart wraps, and insight spans; page scripts call `clearSkeletons()` as soon as data arrives

## Component details
### Slider
Ember gradient track, ember thumb with pale ring and glow (see #year-slider in style.css).

### Buttons (.btn-glass / .btn-ghost)
Glass fill + border, Inter 600. Hover: ember-tinted background, border rgba(255,90,31,0.4), translateY(-1px), soft ember shadow.

### Cards on hover
translateY(-2 to -3px), brighter border, deeper shadow. Always behind a prefers-reduced-motion guard (global reset already handles it).

### Leaflet popups
Dark glass: rgba(14,19,26,0.92) + blur, var(--glass-border), radius 14px. Values: var(--ember), JetBrains Mono 600.

### Chart.js (all pages)
Every config: `responsive: true, maintainAspectRatio: false`.
- Font: `Chart.defaults.font.family = "'Poppins', sans-serif"`
- Cause bars: ember 'rgba(255,90,31,0.8)' (Lightning gets forest green on the Causes page)
- Month bars: forest green 'rgba(74,222,128,0.8)'
- Rounded bars: borderRadius 5, borderSkipped false
- Ticks: 'rgba(200,205,215,0.65)'; gridlines 'rgba(255,255,255,0.06)'; no axis border

## Responsive
- 1180px: stats 2-col, insights 2-col, analytics/causes grids 1-col
- 768px: sidebar → hamburger drawer (dim backdrop, tap outside or Escape closes, focus returns to the toggle), all grids 1-col, hero pill goes static/centered
- Mobile type (≤768px): page titles 1.8rem, KPI numbers 2rem, body 0.9rem, labels never below 0.7rem
- Mobile spacing: card padding 16px, 12px gap between stacked cards, 14px page side padding
- Mobile charts: chart cards fixed at 260px; doughnut canvas capped at 240px with its legend below the chart; x-axis labels rotated 45°, tick font 10px; cause bar charts show only the top 8 causes (JS checks matchMedia 768px)
- Mobile tables: scroll horizontally inside .table-scroll (grid cards need min-width: 0 so the page never widens)
- Mobile map: min-height 380px, legend 0.7rem bottom-left, density pill top row beside the 44px zoom control
- Touch targets ≥44px: nav toggle, nav links, buttons, selects, zoom/layer buttons, slider hit area
- 480px: year card stacks vertically, year number 2rem, pills allowed to wrap
- Nothing overflows at 375px — no horizontal scrollbar on any page

## Forbidden
- Bright/cream backgrounds
- Purple, teal, blue accents — warm wildfire palette + forest green only
- Emoji anywhere — every icon is an inline Lucide SVG
- Any font besides Poppins and JetBrains Mono
- Font weight 700+ — big numbers are light (300/400), the vibe is airy not bulky
- Inline styles in HTML (legend/filter dots excepted — they're data-driven colors)
- Hardcoded stats or dates — every number and "last updated" is computed
