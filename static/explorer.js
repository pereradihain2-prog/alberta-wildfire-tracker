const map = L.map('explorer-map').setView([54.5, -115], 6);

const darkTiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
});
const satelliteTiles = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics'
});
satelliteTiles.addTo(map);
let satelliteOn = true;

document.getElementById('layer-toggle').addEventListener('click', () => {
    if (satelliteOn) {
        map.removeLayer(satelliteTiles);
        darkTiles.addTo(map);
    } else {
        map.removeLayer(darkTiles);
        satelliteTiles.addTo(map);
    }
    satelliteOn = !satelliteOn;
});

let allFires = [];
const markers = L.layerGroup().addTo(map);

function getColor(sizeClass) {
    return sizeClass === 'E' ? '#ff5a1f' :
           sizeClass === 'D' ? '#ff9500' :
           sizeClass === 'C' ? '#ffbb00' : '#ffd60a';
}

const yearSelect = document.getElementById('filter-year');
const causeSelect = document.getElementById('filter-cause');
const classBoxes = document.querySelectorAll('#filter-classes input');
const countEl = document.getElementById('explorer-count');

function applyFilters() {
    const year = yearSelect.value;
    const cause = causeSelect.value;
    const classes = new Set([...classBoxes].filter(b => b.checked).map(b => b.value));

    const filtered = allFires.filter(f =>
        (year === 'all' || f.YEAR === parseInt(year)) &&
        (cause === 'all' || f.GENERAL_CAUSE === cause) &&
        classes.has(f.SIZE_CLASS)
    );

    markers.clearLayers();
    filtered.forEach(fire => {
        L.circleMarker([fire.LATITUDE, fire.LONGITUDE], {
            radius: 5,
            fillColor: getColor(fire.SIZE_CLASS),
            color: getColor(fire.SIZE_CLASS),
            weight: 1,
            fillOpacity: 0.65
        }).bindPopup(`
            <div class="popup-row"><span class="popup-label">Year:</span> <span class="popup-value">${fire.YEAR}</span></div>
            <div class="popup-row"><span class="popup-label">Cause:</span> <span class="popup-value">${fire.GENERAL_CAUSE}</span></div>
            <div class="popup-row"><span class="popup-label">Size Class:</span> <span class="popup-value">${fire.SIZE_CLASS}</span></div>
            <div class="popup-row"><span class="popup-label">Size:</span> <span class="popup-value">${fire.CURRENT_SIZE} hectares</span></div>
        `).addTo(markers);
    });

    countUp(countEl, filtered.length);
}

fetch('/api/fires')
    .then(r => r.json())
    .then(fires => {
        allFires = fires;
        clearSkeletons();

        const years = [...new Set(fires.map(f => f.YEAR))].sort();
        years.forEach(y => {
            const opt = document.createElement('option');
            opt.value = y;
            opt.textContent = y;
            yearSelect.appendChild(opt);
        });

        const causes = [...new Set(fires.map(f => f.GENERAL_CAUSE))].sort();
        causes.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c;
            opt.textContent = c;
            causeSelect.appendChild(opt);
        });

        applyFilters();
    });

yearSelect.addEventListener('change', applyFilters);
causeSelect.addEventListener('change', applyFilters);
classBoxes.forEach(b => b.addEventListener('change', applyFilters));
