/**
 * SPENDSMART – Charts Module
 * Handles all Chart.js chart initialization and updates
 */

/* Keep references to chart instances for proper re-rendering */
const ChartRegistry = {
  overviewPie: null,
  overviewBar: null,
  analyticsBar: null,
  analyticsPie: null
};

/* ── Chart.js Default Config ── */
Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
Chart.defaults.plugins.legend.labels.padding = 14;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   HELPERS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function getChartColors() {
  const isDark = document.getElementById('app-body').classList.contains('dark-mode');
  return {
    textColor: isDark ? 'rgba(240,246,255,0.7)' : 'rgba(15,23,42,0.7)',
    gridColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.07)',
    bgCard: isDark ? '#0d1424' : '#ffffff'
  };
}

function destroyChart(key) {
  if (ChartRegistry[key]) {
    ChartRegistry[key].destroy();
    ChartRegistry[key] = null;
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   PIE CHART – Category Breakdown
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Render or update a pie chart on the given canvas ID
 * @param {string} canvasId
 * @param {string} registryKey
 * @param {Array} expenses - filtered or all
 */
function renderPieChart(canvasId, registryKey, expenses) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  destroyChart(registryKey);

  const cats = getCategories();
  const totals = getCategoryTotals(expenses);
  const catIds = Object.keys(totals).filter(id => totals[id] > 0);

  if (catIds.length === 0) {
    ctx.parentElement.innerHTML = '<p class="empty-state" style="padding:40px;text-align:center;color:var(--text-muted)">No data to display</p>';
    return;
  }

  const { textColor } = getChartColors();

  ChartRegistry[registryKey] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: catIds.map(id => {
        const c = cats.find(c => c.id === id);
        return c ? `${c.emoji} ${c.name}` : id;
      }),
      datasets: [{
        data: catIds.map(id => totals[id]),
        backgroundColor: catIds.map(id => {
          const c = cats.find(c => c.id === id);
          return c ? c.color + 'cc' : '#6366f1cc';
        }),
        borderColor: catIds.map(id => {
          const c = cats.find(c => c.id === id);
          return c ? c.color : '#6366f1';
        }),
        borderWidth: 2,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: textColor,
            font: { size: 11 },
            usePointStyle: true,
            pointStyleWidth: 10
          }
        },
        tooltip: {
          callbacks: {
            label: function(ctx) {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = ((ctx.parsed / total) * 100).toFixed(1);
              const currency = getSettings().currency || '₹';
              return ` ${formatCurrency(ctx.parsed, currency)} (${pct}%)`;
            }
          }
        }
      },
      animation: {
        animateRotate: true,
        duration: 900,
        easing: 'easeInOutQuart'
      }
    }
  });
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   BAR CHART – Monthly Spending
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Render bar chart for last N months
 * @param {string} canvasId
 * @param {string} registryKey
 * @param {number} numMonths
 */
function renderBarChart(canvasId, registryKey, numMonths = 6) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  destroyChart(registryKey);

  const months = getLastNMonths(numMonths);
  const labels = months.map(m => {
    const [yr, mo] = m.split('-');
    return new Date(parseInt(yr), parseInt(mo) - 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
  });
  const data = months.map(m => getTotal(getExpensesByMonth(m)));
  const { textColor, gridColor } = getChartColors();
  const currency = getSettings().currency || '₹';

  ChartRegistry[registryKey] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Spending',
        data,
        backgroundColor: data.map((v, i) => {
          const isMax = v === Math.max(...data);
          return isMax ? 'rgba(99,102,241,0.9)' : 'rgba(99,102,241,0.45)';
        }),
        borderColor: 'rgba(99,102,241,1)',
        borderWidth: 1.5,
        borderRadius: 6,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${formatCurrency(ctx.parsed.y, currency)}`
          }
        }
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: textColor, font: { size: 11 } }
        },
        y: {
          grid: { color: gridColor },
          ticks: {
            color: textColor,
            font: { size: 11 },
            callback: v => formatCurrency(v, currency)
          },
          beginAtZero: true
        }
      },
      animation: {
        duration: 1000,
        easing: 'easeInOutQuart'
      }
    }
  });
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   TOP CATEGORIES LIST
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Render a ranked top-categories list
 * @param {string} containerId
 * @param {Array} expenses
 */
function renderTopCategories(containerId, expenses) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const cats = getCategories();
  const totals = getCategoryTotals(expenses);
  const maxTotal = Math.max(...Object.values(totals), 1);
  const currency = getSettings().currency || '₹';

  const sorted = Object.entries(totals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6);

  if (sorted.length === 0) {
    container.innerHTML = '<p class="empty-state" style="padding:20px;text-align:center;color:var(--text-muted)">No expenses yet</p>';
    return;
  }

  container.innerHTML = sorted.map(([id, total]) => {
    const cat = cats.find(c => c.id === id) || { name: id, emoji: '💼', color: '#94a3b8' };
    const pct = ((total / maxTotal) * 100).toFixed(0);
    return `
      <div class="top-cat-item">
        <div class="top-cat-icon" style="background:${cat.color}22">${cat.emoji}</div>
        <div class="top-cat-info">
          <div class="top-cat-name">${cat.name}</div>
          <div class="top-cat-bar-track">
            <div class="top-cat-bar-fill" style="width:${pct}%;background:${cat.color}"></div>
          </div>
        </div>
        <span class="top-cat-amount">${formatCurrency(total, currency)}</span>
      </div>`;
  }).join('');
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   UPDATE ALL CHARTS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function updateAllCharts(expenses) {
  renderPieChart('overview-pie-chart', 'overviewPie', expenses);
  renderBarChart('overview-bar-chart', 'overviewBar', 6);
  renderPieChart('analytics-pie-chart', 'analyticsPie', expenses);
  renderBarChart('analytics-bar-chart', 'analyticsBar', 12);
  renderTopCategories('top-categories-list', expenses);
}
