const map = L.map('map').setView([54.5, -115], 6);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

let allFires = [];
let markers = L.layerGroup().addTo(map);
let causeChart, monthChart;

Chart.defaults.font.family = "'Inter', sans-serif";

function getColor(sizeClass) {
    return sizeClass === 'E' ? '#ff0000' :
           sizeClass === 'D' ? '#ff6600' :
           sizeClass === 'C' ? '#ffaa00' : '#ffff00';
}

function updateStats(fires) {
    document.getElementById('fire-count').textContent = fires.length.toLocaleString();
    const hectares = fires.reduce((sum, f) => sum + (f.CURRENT_SIZE || 0), 0);
    document.getElementById('hectares').textContent = hectares.toLocaleString(undefined, {maximumFractionDigits: 0});
}

function updateCharts(fires) {
    const causeCounts = {};
    fires.forEach(f => {
        causeCounts[f.GENERAL_CAUSE] = (causeCounts[f.GENERAL_CAUSE] || 0) + 1;
    });

    const monthCounts = Array(12).fill(0);
    fires.forEach(f => {
        if (f.MONTH) monthCounts[f.MONTH - 1]++;
    });

    if (causeChart) causeChart.destroy();
    causeChart = new Chart(document.getElementById('cause-chart'), {
        type: 'bar',
        data: {
            labels: Object.keys(causeCounts),
            datasets: [{
                data: Object.values(causeCounts),
                backgroundColor: 'rgba(232, 130, 90, 0.85)',
                hoverBackgroundColor: 'rgba(232, 130, 90, 1)',
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: {
                    ticks: { color: 'rgba(255,255,255,0.55)', font: { size: 9 } },
                    grid: { display: false },
                    border: { color: 'rgba(255,255,255,0.14)' }
                },
                y: {
                    ticks: { color: 'rgba(255,255,255,0.55)', maxTicksLimit: 4 },
                    grid: { color: 'rgba(255,255,255,0.07)' },
                    border: { display: false }
                }
            }
        }
    });

    if (monthChart) monthChart.destroy();
    monthChart = new Chart(document.getElementById('month-chart'), {
        type: 'bar',
        data: {
            labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
            datasets: [{
                data: monthCounts,
                backgroundColor: 'rgba(245, 190, 110, 0.85)',
                hoverBackgroundColor: 'rgba(245, 190, 110, 1)',
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: {
                    ticks: { color: 'rgba(255,255,255,0.55)', font: { size: 9 } },
                    grid: { display: false },
                    border: { color: 'rgba(255,255,255,0.14)' }
                },
                y: {
                    ticks: { color: 'rgba(255,255,255,0.55)', maxTicksLimit: 4 },
                    grid: { color: 'rgba(255,255,255,0.07)' },
                    border: { display: false }
                }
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
            fillOpacity: 0.7
        }).bindPopup(`
            <div class="popup-row"><span class="popup-label">Year:</span> <span class="popup-value">${fire.YEAR}</span></div>
            <div class="popup-row"><span class="popup-label">Cause:</span> <span class="popup-value">${fire.GENERAL_CAUSE}</span></div>
            <div class="popup-row"><span class="popup-label">Size Class:</span> <span class="popup-value">${fire.SIZE_CLASS}</span></div>
            <div class="popup-row"><span class="popup-label">Size:</span> <span class="popup-value">${fire.CURRENT_SIZE} hectares</span></div>
        `).addTo(markers);
    });
}

fetch('/api/fires')
    .then(response => response.json())
    .then(fires => {
        allFires = fires;
        renderFires(allFires);
        updateStats(allFires);
        updateCharts(allFires);
    });

const slider = document.getElementById('year-slider');
const yearLabel = document.getElementById('year-label');
const resetBtn = document.getElementById('reset-btn');

slider.addEventListener('input', () => {
    const year = parseInt(slider.value);
    yearLabel.textContent = year;
    const filtered = allFires.filter(f => f.YEAR === year);
    renderFires(filtered);
    updateStats(filtered);
    updateCharts(filtered);
});

resetBtn.addEventListener('click', () => {
    yearLabel.textContent = 'All';
    renderFires(allFires);
    updateStats(allFires);
    updateCharts(allFires);
});