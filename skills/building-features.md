# Feature Building Guide — Alberta Wildfire Tracker
How to add any new feature to this project without breaking what works.

## The golden workflow
1. Read app.py, index.html, style.css, map.js FULLY before writing anything
2. State the plan in 2-3 sentences
3. Build the backend piece first (if any), test it in browser at the /api/... URL
4. Build the frontend piece, wire it to existing update flow
5. Give the user ONE test instruction: "drag the slider and check X"

## The data flow (memorize this)
```
Flask /api/fires → fetch() → allFires array
                                  ↓
              slider/reset events filter allFires
                                  ↓
        renderFires(f) + updateStats(f) + updateCharts(f)
             ALWAYS called together, all three
```
Any new visual element that reacts to filtering gets its own updateX(fires) function, called in ALL THREE places (initial fetch, slider handler, reset handler).

## Adding a new API endpoint
Pattern to follow in app.py:
```python
@app.route("/api/<name>")
def get_<name>():
    result = df[...].dropna()   # always dropna before jsonify
    return jsonify(result.to_dict(orient="records"))
```
- Never mutate the global df inside a route
- Datetime parsing happens ONCE at file load, never inside routes

## Known data quirks (learned the hard way)
- ~10% of rows have missing TEMPERATURE / RELATIVE_HUMIDITY / WIND_SPEED
- Some FIRE_START_DATE values are unparseable → always errors="coerce"
- SIZE_CLASS values: A (smallest) to E (catastrophic). ~92% of fires are A/B
- CURRENT_SIZE is in hectares, can be 0.01 or 500,000+ — format with toLocaleString

## Performance rules
- 27,000+ markers is the max Leaflet handles smoothly with circleMarker — if adding more data, use marker clustering (leaflet.markercluster plugin)
- Never re-fetch /api/fires on filter changes — filter the in-memory allFires array
- Charts: destroy() before re-creating, or memory leaks

## Future features backlog (in priority order)
1. Live active-fire feed from Alberta Wildfire status API (v2 headline feature)
2. Fire risk indicator per forest area
3. "Biggest fires" leaderboard panel with click-to-zoom
4. Cause filter dropdown (works alongside year slider)
5. Canada-wide expansion (CWFIS national data)

## Testing checklist before saying "done"
- [ ] Page loads with no console errors (F12 → Console)
- [ ] Slider drag updates map + stats + charts together
- [ ] Reset button restores everything
- [ ] Popups open on marker click
- [ ] No horizontal scrollbar at 375px width
- [ ] python app.py restarts clean with no traceback