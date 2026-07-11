const isMobile = window.matchMedia('(max-width: 768px)').matches;

Chart.defaults.font.family = "'Poppins', sans-serif";
Chart.defaults.font.size = 10;
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Chart.defaults.animation = false;
}

fetch('/api/causes')
    .then(r => r.json())
    .then(causes => {
        clearSkeletons();
        // On mobile only the top 8 causes fit without hair-thin bars;
        // the table below still lists every cause
        const shownCauses = isMobile ? causes.slice(0, 8) : causes;
        new Chart(document.getElementById('causes-chart'), {
            type: 'bar',
            data: {
                labels: shownCauses.map(c => c.GENERAL_CAUSE),
                datasets: [{
                    data: shownCauses.map(c => c.count),
                    backgroundColor: shownCauses.map(c =>
                        c.GENERAL_CAUSE === 'Lightning' ? 'rgba(74,222,128,0.8)' : 'rgba(255,90,31,0.8)'),
                    borderRadius: 5,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: {
                        ticks: { color: 'rgba(200,205,215,0.65)', autoSkip: false, maxRotation: 45, minRotation: isMobile ? 45 : 30 },
                        grid: { display: false },
                        border: { display: false }
                    },
                    y: {
                        ticks: { color: 'rgba(200,205,215,0.65)', maxTicksLimit: 6 },
                        grid: { color: 'rgba(255,255,255,0.06)' },
                        border: { display: false }
                    }
                }
            }
        });

        const total = causes.reduce((s, c) => s + c.count, 0);
        const lightning = causes.find(c => c.GENERAL_CAUSE === 'Lightning');
        const lightningCount = lightning ? lightning.count : 0;
        const humanCount = total - lightningCount;
        const humanPct = (humanCount / total) * 100;
        const naturalPct = (lightningCount / total) * 100;

        document.getElementById('split-human').style.width = humanPct.toFixed(1) + '%';
        document.getElementById('split-natural').style.width = naturalPct.toFixed(1) + '%';
        document.getElementById('human-pct').textContent = humanPct.toFixed(1) + '%';
        document.getElementById('natural-pct').textContent = naturalPct.toFixed(1) + '%';

        const topHuman = causes.filter(c => c.GENERAL_CAUSE !== 'Lightning').slice(0, 3);
        const lightningHa = lightning ? Math.round(lightning.hectares) : 0;
        const humanHa = Math.round(causes.reduce((s, c) =>
            c.GENERAL_CAUSE === 'Lightning' ? s : s + c.hectares, 0));

        document.getElementById('causes-breakdown').innerHTML = `
            <p>Of the <strong>${total.toLocaleString()}</strong> recorded wildfires,
               <strong>${humanCount.toLocaleString()}</strong> (${humanPct.toFixed(1)}%) trace back to
               human-linked causes, while lightning accounts for
               <strong>${lightningCount.toLocaleString()}</strong> (${naturalPct.toFixed(1)}%).</p>
            <p>The largest human-linked categories are
               ${topHuman.map(c => `<strong>${c.GENERAL_CAUSE}</strong> (${c.count.toLocaleString()})`).join(', ')}.</p>
            <p>Lightning fires burned <strong>${lightningHa.toLocaleString()} ha</strong> in total —
               often igniting in remote areas where response takes longer — versus
               <strong>${humanHa.toLocaleString()} ha</strong> from all human-linked causes combined.</p>
        `;

        const tbody = document.querySelector('#causes-table tbody');
        tbody.innerHTML = causes.map(c => `
            <tr>
                <td>${c.GENERAL_CAUSE}</td>
                <td class="num">${c.count.toLocaleString()}</td>
                <td class="num">${Math.round(c.hectares).toLocaleString()}</td>
                <td class="num">${c.avg_size.toFixed(1)}</td>
            </tr>
        `).join('');
    });
