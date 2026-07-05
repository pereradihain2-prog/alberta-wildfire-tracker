# Design System — Alberta Wildfire Tracker
The single source of truth for every visual decision. If a value isn't in this file, don't invent it — ask.

## Design concept
"Emergency operations center at night." The feeling of a wildfire command room: dark, focused, data glowing against the darkness. The map is the hero — everything else is instrumentation around it. Disciplined, quiet panels; ONE bold signature element (the ember glow header).

NOT: a marketing site, a dashboard template, a generic AI gradient app.

## Color tokens (CSS variables — define once in :root)
```css
:root {
  --bg: #080c14;              /* night sky over boreal forest */
  --bg-deep: #05070d;         /* deepest layer, page edges */
  --surface: rgba(255,255,255,0.04);   /* glass panel fill */
  --surface-hover: rgba(255,255,255,0.07);
  --border: rgba(255,255,255,0.08);
  --ember: #ff4500;           /* primary accent — fire */
  --ember-glow: rgba(255,69,0,0.35);
  --warning: #ff9500;         /* orange — major fires */
  --caution: #ffd60a;         /* yellow — smaller fires */
  --smoke: rgba(200,200,210,0.55);  /* muted labels */
  --text: #f2f2f5;
}
```
Never use raw hex values in component CSS — always the variables.

## Typography
Import in HTML head:
```html
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```
- Display (big numbers, main title): 'Bebas Neue', letter-spacing 0.02em
- Everything else: 'Inter'
- Labels/eyebrows: Inter 600, 0.72rem, uppercase, letter-spacing 0.08em, color var(--smoke)
- Body: Inter 400, 0.9rem
- NO other fonts. NO Arial fallback showing.

## Type scale
- Page title: Bebas Neue 3.2rem
- Stat numbers: Bebas Neue 2.8rem, color var(--ember)
- Card headings: Inter 600 0.72rem uppercase (eyebrow style)
- Subtitle: Inter 400 0.9rem var(--smoke)

## Glassmorphism recipe (all panels/cards)
```css
background: var(--surface);
backdrop-filter: blur(16px);
-webkit-backdrop-filter: blur(16px);
border: 1px solid var(--border);
border-radius: 16px;
box-shadow: 0 4px 24px rgba(0,0,0,0.5);
```

## Signature element (the ONE bold thing)
Behind the header only: a fixed radial glow suggesting distant fire on the horizon.
```css
body::before {
  content: '';
  position: fixed;
  top: -30vh; left: 50%;
  transform: translateX(-50%);
  width: 90vw; height: 60vh;
  background: radial-gradient(ellipse at center,
    rgba(255,69,0,0.12) 0%,
    rgba(255,69,0,0.04) 40%,
    transparent 70%);
  pointer-events: none;
  z-index: 0;
}
```
Everything else stays quiet. Do not add more glows, animations, or gradients elsewhere.

## Layout spec (top to bottom)
1. **Header** — transparent, centered, padding 28px 20px 20px. Title + subtitle. Bottom border: 1px solid var(--ember) with box-shadow 0 2px 24px var(--ember-glow)
2. **Controls** — ONE centered glass pill, max-width 640px, margin 16px auto, padding 12px 24px. Contains: year label, slider, reset button in a flex row, gap 16px
3. **Stats row** — flex, centered, gap 16px, margin 16px auto. Two glass cards, each min-width 220px, padding 16px 28px, text-align center. Eyebrow label on top, Bebas Neue number below
4. **Charts row** — flex, gap 16px, padding 0 20px, height 240px. Two glass cards, each flex:1, padding 16px. Eyebrow heading + canvas filling remaining space
5. **Map** — width 100%, height calc(100vh - 470px), min-height 380px, margin-top 16px, no border-radius (full bleed)

## Component details
### Slider
```css
accent-color: var(--ember);
```
### Reset button
```css
background: var(--ember); color: #fff; border: none;
padding: 8px 18px; border-radius: 8px;
font: 600 0.85rem 'Inter'; cursor: pointer;
transition: all 0.15s ease;
```
Hover: background #ff5a1a, transform translateY(-1px)

### Map legend (floating, bottom-left of map)
Glass recipe, compact: padding 10px 14px, font-size 0.75rem, z-index 1000, position absolute, bottom 20px, left 12px. Rows: colored dot + severity name.
Colors: E = var(--ember) "Catastrophic", D = var(--warning) "Major", C = #ffaa00 "Significant", A/B = var(--caution) "Minor"

### Leaflet popups (override defaults)
```css
.leaflet-popup-content-wrapper {
  background: #10141f; color: var(--text);
  border: 1px solid var(--border); border-radius: 12px;
}
.leaflet-popup-tip { background: #10141f; }
```
Values in popups: color var(--ember), font-weight 600

### Chart.js (in map.js — the ONLY allowed JS change)
Both chart configs must include:
```js
options: {
  responsive: true,
  maintainAspectRatio: false,
  ...
}
```
Bar colors: cause chart var(--ember) → use '#ff4500'; month chart '#ff9500'
Tick labels: 'rgba(200,200,210,0.55)', font size 10
Gridlines: color 'rgba(255,255,255,0.05)'

## Responsive (max-width: 768px)
- Stats row and charts row: flex-direction column
- Charts panel height: auto, each chart 200px
- Controls pill: flex-wrap wrap
- Title: 2.2rem

## Forbidden
- Cream/beige backgrounds
- Acid green, purple, teal accents
- More than one animation
- Emoji anywhere except the single 🔥 in the title
- Rounded corners on the map
- Any font besides Bebas Neue and Inter
- Inline styles in HTML