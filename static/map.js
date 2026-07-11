const map = L.map('map', { zoomControl: true }).setView([54.5, -115], 6);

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
let currentYear = null; // null = all years
let markers = L.layerGroup().addTo(map);
let causeChart, monthChart;
let firesSpark, hectaresSpark, monthSpark;

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTH_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const MOBILE_MQ = window.matchMedia('(max-width: 768px)');

Chart.defaults.font.family = "'Poppins', sans-serif";
Chart.defaults.font.size = MOBILE_MQ.matches ? 10 : 9;
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Chart.defaults.animation = false;
}

function getColor(sizeClass) {
    return sizeClass === 'E' ? '#ff5a1f' :
           sizeClass === 'D' ? '#ff9500' :
           sizeClass === 'C' ? '#ffbb00' : '#ffd60a';
}

function fmt(n, digits = 0) {
    return n.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function pctDelta(current, previous) {
    if (!previous) return null;
    return ((current - previous) / previous) * 100;
}

function deltaText(delta, vsYear) {
    if (delta === null || !isFinite(delta)) return '';
    const arrow = delta >= 0 ? '↑' : '↓';
    return `${arrow} ${Math.abs(delta).toFixed(1)}% vs ${vsYear}`;
}

function updateStats(fires) {
    countUp(document.getElementById('fire-count'), fires.length);
    const hectares = fires.reduce((sum, f) => sum + (f.CURRENT_SIZE || 0), 0);
    countUp(document.getElementById('hectares'), hectares);

    const firesCaption = document.getElementById('fires-caption');
    const hectaresCaption = document.getElementById('hectares-caption');
    if (currentYear !== null) {
        const prev = allFires.filter(f => f.YEAR === currentYear - 1);
        const prevHa = prev.reduce((s, f) => s + (f.CURRENT_SIZE || 0), 0);
        firesCaption.textContent = deltaText(pctDelta(fires.length, prev.length), currentYear - 1);
        hectaresCaption.textContent = deltaText(pctDelta(hectares, prevHa), currentYear - 1);
    } else {
        firesCaption.textContent = '2006–2025';
        hectaresCaption.textContent = '2006–2025';
    }

    // Largest fire in the current selection
    const largestEl = document.getElementById('largest-fire');
    const nameEl = document.getElementById('largest-fire-name');
    const dateEl = document.getElementById('largest-fire-date');
    if (fires.length) {
        const largest = fires.reduce((a, b) => (b.CURRENT_SIZE || 0) > (a.CURRENT_SIZE || 0) ? b : a);
        countUp(largestEl, largest.CURRENT_SIZE || 0);
        nameEl.textContent = largest.FIRE_NAME || largest.FIRE_NUMBER || largest.GENERAL_CAUSE || '—';
        dateEl.textContent = largest.FIRE_START_DATE || String(largest.YEAR);
    } else {
        cancelAnimationFrame(largestEl._raf);
        largestEl.textContent = '—';
        nameEl.textContent = 'No fires in selection';
        dateEl.textContent = '';
    }

    // Peak month in the current selection
    const monthCounts = Array(12).fill(0);
    const monthHa = Array(12).fill(0);
    fires.forEach(f => {
        if (f.MONTH) {
            monthCounts[f.MONTH - 1]++;
            monthHa[f.MONTH - 1] += f.CURRENT_SIZE || 0;
        }
    });
    const peakIdx = monthCounts.indexOf(Math.max(...monthCounts));
    if (fires.length && monthCounts[peakIdx] > 0) {
        document.getElementById('peak-month').textContent = MONTH_FULL[peakIdx];
        document.getElementById('peak-caption').textContent =
            `${fmt(monthCounts[peakIdx])} fires • ${fmt(monthHa[peakIdx])} ha`;
    } else {
        document.getElementById('peak-month').textContent = '—';
        document.getElementById('peak-caption').textContent = '';
    }

    updateMonthSpark(monthCounts);
}

/* --- Mini sparklines in the stat cards --- */

const SPARK_BASE = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: { x: { display: false }, y: { display: false } },
    animation: false,
    events: []
};

function buildYearSparks() {
    const years = [...new Set(allFires.map(f => f.YEAR))].sort();
    const counts = years.map(y => allFires.filter(f => f.YEAR === y).length);
    const ha = years.map(y => allFires.filter(f => f.YEAR === y)
        .reduce((s, f) => s + (f.CURRENT_SIZE || 0), 0));

    firesSpark = new Chart(document.getElementById('fires-spark'), {
        type: 'line',
        data: { labels: years, datasets: [{
            data: counts,
            borderColor: '#ff5a1f',
            backgroundColor: 'rgba(255,90,31,0.22)',
            fill: true, tension: 0.4, pointRadius: 0, borderWidth: 1.5
        }]},
        options: SPARK_BASE
    });

    hectaresSpark = new Chart(document.getElementById('hectares-spark'), {
        type: 'line',
        data: { labels: years, datasets: [{
            data: ha,
            borderColor: '#4ade80',
            backgroundColor: 'rgba(74,222,128,0.16)',
            fill: true, tension: 0.4, pointRadius: 0, borderWidth: 1.5
        }]},
        options: SPARK_BASE
    });
}

function updateMonthSpark(monthCounts) {
    if (monthSpark) monthSpark.destroy();
    monthSpark = new Chart(document.getElementById('month-spark'), {
        type: 'bar',
        data: { labels: MONTH_NAMES, datasets: [{
            data: monthCounts,
            backgroundColor: 'rgba(255,187,0,0.75)',
            borderRadius: 2,
            barPercentage: 0.7
        }]},
        options: SPARK_BASE
    });
}

/* --- Main charts --- */

const AXIS_STYLE = {
    ticks: { color: 'rgba(200,205,215,0.65)' },
    grid: { color: 'rgba(255,255,255,0.06)' },
    border: { display: false }
};

function updateCharts(fires) {
    const scopeText = currentYear === null ? 'All Years' : String(currentYear);
    document.querySelectorAll('.chart-scope').forEach(el => el.textContent = scopeText);

    const mobile = MOBILE_MQ.matches;
    const xTicks = mobile
        ? { ...AXIS_STYLE.ticks, maxRotation: 45, minRotation: 45 }
        : AXIS_STYLE.ticks;

    const causeCounts = {};
    fires.forEach(f => {
        causeCounts[f.GENERAL_CAUSE] = (causeCounts[f.GENERAL_CAUSE] || 0) + 1;
    });
    const sortedCauses = Object.entries(causeCounts).sort((a, b) => b[1] - a[1]);
    // On mobile only the top 8 causes fit without hair-thin bars
    const shownCauses = mobile ? sortedCauses.slice(0, 8) : sortedCauses;

    const monthCounts = Array(12).fill(0);
    fires.forEach(f => {
        if (f.MONTH) monthCounts[f.MONTH - 1]++;
    });

    if (causeChart) causeChart.destroy();
    causeChart = new Chart(document.getElementById('cause-chart'), {
        type: 'bar',
        data: {
            labels: shownCauses.map(c => c[0]),
            datasets: [{
                data: shownCauses.map(c => c[1]),
                backgroundColor: 'rgba(255,90,31,0.8)',
                hoverBackgroundColor: '#ff5a1f',
                borderRadius: 5,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ...AXIS_STYLE, grid: { display: false }, ticks: xTicks },
                y: { ...AXIS_STYLE, ticks: { ...AXIS_STYLE.ticks, maxTicksLimit: 5 } }
            }
        }
    });

    if (monthChart) monthChart.destroy();
    monthChart = new Chart(document.getElementById('month-chart'), {
        type: 'bar',
        data: {
            labels: MONTH_NAMES,
            datasets: [{
                data: monthCounts,
                backgroundColor: 'rgba(74,222,128,0.8)',
                hoverBackgroundColor: '#4ade80',
                borderRadius: 5,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ...AXIS_STYLE, grid: { display: false }, ticks: xTicks },
                y: { ...AXIS_STYLE, ticks: { ...AXIS_STYLE.ticks, maxTicksLimit: 5 } }
            }
        }
    });
}

function renderFires(fires) {
    markers.clearLayers();
    fires.forEach(fire => {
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
}

/* --- Key insights, computed once from the full dataset --- */

function computeInsights() {
    const byYear = {};
    const byMonth = Array(12).fill(0);
    const byCause = {};
    let north = 0, central = 0, south = 0;

    allFires.forEach(f => {
        byYear[f.YEAR] = (byYear[f.YEAR] || 0) + 1;
        if (f.MONTH) byMonth[f.MONTH - 1]++;
        byCause[f.GENERAL_CAUSE] = (byCause[f.GENERAL_CAUSE] || 0) + 1;
        if (f.LATITUDE >= 56) north++;
        else if (f.LATITUDE >= 53.5) central++;
        else south++;
    });

    const topYear = Object.entries(byYear).sort((a, b) => b[1] - a[1])[0];
    const topMonthIdx = byMonth.indexOf(Math.max(...byMonth));
    const topCause = Object.entries(byCause).sort((a, b) => b[1] - a[1])[0];
    const regions = [['Northern Alberta', north], ['Central Alberta', central], ['Southern Alberta', south]]
        .sort((a, b) => b[1] - a[1])[0];

    document.getElementById('insight-year').innerHTML =
        `<strong>${topYear[0]}</strong> was the most active year with ${fmt(topYear[1])} fires recorded.`;
    document.getElementById('insight-month').innerHTML =
        `<strong>${MONTH_FULL[topMonthIdx]}</strong> has the highest wildfire activity on average.`;
    document.getElementById('insight-cause').innerHTML =
        `<strong>${topCause[0]}</strong> is the leading recorded cause of wildfires.`;
    document.getElementById('insight-region').innerHTML =
        `<strong>${regions[0]}</strong> experiences the highest wildfire density.`;
}

fetch('/api/fires')
    .then(response => response.json())
    .then(fires => {
        allFires = fires;
        clearSkeletons();
        renderFires(allFires);
        updateStats(allFires);
        updateCharts(allFires);
        buildYearSparks();
        computeInsights();
    });

const slider = document.getElementById('year-slider');
const yearLabel = document.getElementById('year-label');
const resetBtn = document.getElementById('reset-btn');

slider.addEventListener('input', () => {
    const year = parseInt(slider.value);
    currentYear = year;
    yearLabel.textContent = year;
    const filtered = allFires.filter(f => f.YEAR === year);
    renderFires(filtered);
    updateStats(filtered);
    updateCharts(filtered);
});

resetBtn.addEventListener('click', () => {
    currentYear = null;
    yearLabel.textContent = 'All';
    renderFires(allFires);
    updateStats(allFires);
    updateCharts(allFires);
});

/* --- Location search: geocode within Alberta and pan the map --- */

const searchInput = document.querySelector('.map-search input');
searchInput.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const query = searchInput.value.trim();
    if (!query) return;
    const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' +
        encodeURIComponent(query + ', Alberta, Canada');
    fetch(url)
        .then(r => r.json())
        .then(results => {
            if (results.length) {
                map.setView([parseFloat(results[0].lat), parseFloat(results[0].lon)], 9);
            } else {
                searchInput.value = '';
                searchInput.placeholder = 'No match — try again';
            }
        })
        .catch(() => {});
});
