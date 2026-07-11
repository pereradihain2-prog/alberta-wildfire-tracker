const isMobile = window.matchMedia('(max-width: 768px)').matches;

Chart.defaults.font.family = "'Poppins', sans-serif";
Chart.defaults.font.size = 10;
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Chart.defaults.animation = false;
}

const AXIS_STYLE = {
    ticks: { color: 'rgba(200,205,215,0.65)' },
    grid: { color: 'rgba(255,255,255,0.06)' },
    border: { display: false }
};

const CLASS_COLORS = {
    A: '#ffd60a', B: '#ffd60a', C: '#ffbb00', D: '#ff9500', E: '#ff5a1f'
};

fetch('/api/analytics')
    .then(r => r.json())
    .then(data => {
        clearSkeletons();
        const years = data.by_year.map(d => d.YEAR);

        new Chart(document.getElementById('year-chart'), {
            type: 'line',
            data: {
                labels: years,
                datasets: [{
                    label: 'Fires',
                    data: data.by_year.map(d => d.count),
                    borderColor: '#ff5a1f',
                    backgroundColor: 'rgba(255,90,31,0.18)',
                    fill: true,
                    tension: 0.35,
                    pointRadius: 3,
                    pointBackgroundColor: '#ff5a1f',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            afterLabel: ctx =>
                                `${Math.round(data.by_year[ctx.dataIndex].hectares).toLocaleString()} ha burned`
                        }
                    }
                },
                scales: {
                    x: {
                        ...AXIS_STYLE,
                        grid: { display: false },
                        ticks: isMobile
                            ? { ...AXIS_STYLE.ticks, maxRotation: 45, minRotation: 45 }
                            : AXIS_STYLE.ticks
                    },
                    y: { ...AXIS_STYLE, ticks: { ...AXIS_STYLE.ticks, maxTicksLimit: 6 } }
                }
            }
        });

        const classes = data.size_classes;
        new Chart(document.getElementById('class-chart'), {
            type: 'doughnut',
            data: {
                labels: classes.map(c => `Class ${c.SIZE_CLASS}`),
                datasets: [{
                    data: classes.map(c => c.count),
                    backgroundColor: classes.map(c => CLASS_COLORS[c.SIZE_CLASS] || '#ffd60a'),
                    borderColor: 'rgba(10,14,20,0.9)',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '58%',
                plugins: {
                    legend: {
                        position: isMobile ? 'bottom' : 'right',
                        labels: { color: 'rgba(200,205,215,0.8)', boxWidth: 10, padding: isMobile ? 8 : 12 }
                    }
                }
            }
        });

        const tbody = document.querySelector('#top-fires-table tbody');
        tbody.innerHTML = data.top_fires.map((f, i) => `
            <tr>
                <td class="num">${i + 1}</td>
                <td>${f.FIRE_NAME || f.FIRE_NUMBER || '—'}</td>
                <td class="num">${f.YEAR}</td>
                <td>${f.GENERAL_CAUSE}</td>
                <td class="num">${f.SIZE_CLASS}</td>
                <td class="num">${Math.round(f.CURRENT_SIZE).toLocaleString()}</td>
            </tr>
        `).join('');
    });
