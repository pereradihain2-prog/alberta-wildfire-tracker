# Alberta Wildfire Tracker — Project Instructions

## What this project is
A full-stack wildfire data visualization app for Alberta, Canada. Flask backend serving real Government of Alberta wildfire data (2006–2025, 27,000+ fires), frontend with Leaflet.js map, Chart.js charts, year filtering, and live stats.

Built by a Grade 12 student as a university portfolio project. Code quality and visual polish both matter — this will be shown to admissions committees and scholarship panels.

## Architecture (do not change without asking)
- `app.py` — Flask backend. Page routes: `/` (dashboard), `/map`, `/analytics`, `/causes`, `/about`. API routes: `/api/fires`, `/api/analytics`, `/api/causes`
- `templates/base.html` — shared shell (sidebar, background, fonts); all pages extend it
- `templates/index.html`, `map.html`, `analytics.html`, `causes.html`, `about.html` — one per route
- `static/style.css` — all styles
- `static/map.js` — dashboard logic (map, charts, filters, stats, insights)
- `static/explorer.js`, `analytics.js`, `causes.js` — per-page logic
- `data/wildfires.csv` — source data. NEVER modify this file.

## Hard rules
1. NEVER change HTML element IDs. JavaScript depends on: `map`, `year-slider`, `year-label`, `reset-btn`, `fire-count`, `hectares`, `cause-chart`, `month-chart`
2. NEVER break the data flow: fetch → allFires → renderFires/updateStats/updateCharts
3. NEVER touch `data/wildfires.csv`
4. Before editing any file, read it fully first
5. After any CSS change, check there are no duplicate selectors (there have been duplicate `#map` rules before — this causes bugs)
6. All three update functions (renderFires, updateStats, updateCharts) must ALWAYS be called together in all three places: initial fetch, slider event, reset button
7. Keep everything mobile responsive down to 375px

## Design system
Read `skills/design-system.md` before making ANY visual change. It is the single source of truth for colors, fonts, spacing, and component styles. Do not invent new colors or fonts outside that file.

## Writing style for any UI text
- Sentence case, plain verbs, no filler
- Labels label. Numbers are the heroes.
- This is an emergency-data tool, not a marketing site — no hype words

## When adding features
- Propose the plan in one short paragraph BEFORE writing code
- One feature at a time, fully working, before starting the next
- Test instructions: tell the user exactly what to click/check to verify it works