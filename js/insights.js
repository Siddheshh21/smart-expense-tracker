/**
 * SPENDSMART – AI Insights Engine
 * Generates smart spending insights client-side,
 * with optional PHP-backend augmentation.
 */

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   INSIGHT TEMPLATES
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const INSIGHT_TYPES = {
  OVERSPEND_CAT: 'alert',
  MONTH_COMPARISON: 'info',
  HIGH_TXN: 'warning',
  BUDGET_WARN: 'alert',
  BUDGET_OK: 'success',
  LOW_SPEND: 'success',
  PREDICTION: 'info',
  CATEGORY_DOMINATION: 'warning',
  NO_DATA: 'info'
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CORE ENGINE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Generate all insights from current data
 * @returns {Array<Object>} – list of insight objects
 */
function generateInsights() {
  const expenses = getExpenses();
  const budget = getBudget();
  const categories = getCategories();
  const currency = getSettings().currency || '₹';
  const insights = [];

  // ── No data
  if (expenses.length === 0) {
    insights.push({
      type: INSIGHT_TYPES.NO_DATA,
      icon: '📭',
      title: 'No Expenses Yet',
      desc: 'Start adding expenses to unlock AI-powered insights about your spending patterns!'
    });
    return insights;
  }

  const now = new Date();
  const thisMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`;

  const thisMonthExpenses = getExpensesByMonth(thisMonthKey);
  const lastMonthExpenses = getExpensesByMonth(lastMonthKey);

  const thisMonthTotal = getTotal(thisMonthExpenses);
  const lastMonthTotal = getTotal(lastMonthExpenses);
  const allTimeTotal = getTotal(expenses);
  const catTotals = getCategoryTotals(thisMonthExpenses.length > 0 ? thisMonthExpenses : expenses);

  /* ─── 1. Budget Insights ─── */
  if (budget > 0) {
    const pct = (thisMonthTotal / budget) * 100;
    if (pct >= 100) {
      insights.push({
        type: 'alert',
        icon: '🚨',
        title: 'Budget Exceeded!',
        desc: `You've spent ${formatCurrency(thisMonthTotal, currency)} this month, exceeding your budget of ${formatCurrency(budget, currency)} by ${formatCurrency(thisMonthTotal - budget, currency)}.`
      });
    } else if (pct >= 80) {
      insights.push({
        type: 'warning',
        icon: '⚠️',
        title: 'Budget Almost Full',
        desc: `You've used ${pct.toFixed(1)}% of your monthly budget. Only ${formatCurrency(budget - thisMonthTotal, currency)} remaining!`
      });
    } else if (pct < 50 && thisMonthExpenses.length > 0) {
      insights.push({
        type: 'success',
        icon: '🎉',
        title: 'Great Budget Control!',
        desc: `You're on track! Only ${pct.toFixed(1)}% of your ${formatCurrency(budget, currency)} budget used this month.`
      });
    }
  }

  /* ─── 2. Month-over-Month Comparison ─── */
  if (thisMonthTotal > 0 && lastMonthTotal > 0) {
    const changePct = ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100;
    if (changePct > 0) {
      insights.push({
        type: INSIGHT_TYPES.MONTH_COMPARISON,
        icon: '📈',
        title: 'Spending Up This Month',
        desc: `Your spending increased by ${changePct.toFixed(1)}% compared to last month (${formatCurrency(lastMonthTotal, currency)} → ${formatCurrency(thisMonthTotal, currency)}).`
      });
    } else {
      insights.push({
        type: 'success',
        icon: '📉',
        title: 'Spending Down This Month',
        desc: `Great job! Your spending decreased by ${Math.abs(changePct).toFixed(1)}% compared to last month (${formatCurrency(lastMonthTotal, currency)} → ${formatCurrency(thisMonthTotal, currency)}).`
      });
    }
  } else if (thisMonthTotal > 0 && lastMonthTotal === 0) {
    insights.push({
      type: 'info',
      icon: '🆕',
      title: 'First Active Month',
      desc: `This is your first month with recorded expenses. You've spent ${formatCurrency(thisMonthTotal, currency)} so far.`
    });
  }

  /* ─── 3. Category Overspending ─── */
  const totalForAnalysis = thisMonthExpenses.length > 0 ? thisMonthTotal : allTimeTotal;
  Object.entries(catTotals).forEach(([catId, total]) => {
    const pct = totalForAnalysis > 0 ? (total / totalForAnalysis) * 100 : 0;
    const cat = categories.find(c => c.id === catId);
    const catName = cat ? `${cat.emoji} ${cat.name}` : catId;

    if (pct > 40) {
      insights.push({
        type: INSIGHT_TYPES.OVERSPEND_CAT,
        icon: '🔴',
        title: `${catName} Dominating Spend`,
        desc: `${catName} accounts for ${pct.toFixed(1)}% of your expenses (${formatCurrency(total, currency)}). Consider reviewing this category.`
      });
    } else if (pct > 30) {
      insights.push({
        type: INSIGHT_TYPES.CATEGORY_DOMINATION,
        icon: '🟡',
        title: `${catName} is High`,
        desc: `${catName} makes up ${pct.toFixed(1)}% of your spending. You might want to watch this category.`
      });
    }
  });

  /* ─── 4. High Single Transaction ─── */
  const avgAmount = allTimeTotal / expenses.length;
  const highTxns = expenses.filter(e => e.amount > avgAmount * 3 && e.amount > 1000);
  if (highTxns.length > 0) {
    const highest = highTxns.sort((a, b) => b.amount - a.amount)[0];
    const cat = categories.find(c => c.id === highest.category);
    insights.push({
      type: INSIGHT_TYPES.HIGH_TXN,
      icon: '💸',
      title: 'Unusually High Transaction',
      desc: `Your expense of ${formatCurrency(highest.amount, currency)} on "${highest.description || cat?.name || highest.category}" (${formatDate(highest.date)}) is significantly above your average of ${formatCurrency(Math.round(avgAmount), currency)}.`
    });
  }

  /* ─── 5. Prediction ─── */
  const prediction = predictNextMonth();
  if (prediction > 0) {
    insights.push({
      type: INSIGHT_TYPES.PREDICTION,
      icon: '🔮',
      title: 'Next Month Prediction',
      desc: `Based on your last 3 months of spending, you're projected to spend approximately ${formatCurrency(prediction, currency)} next month.`
    });
  }

  /* ─── 6. Weekend vs Weekday Spending ─── */
  const weekendExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getDay() === 0 || d.getDay() === 6;
  });
  const weekendTotal = getTotal(weekendExpenses);
  const weekdayTotal = allTimeTotal - weekendTotal;
  if (weekendExpenses.length > 3 && weekendTotal > weekdayTotal * 0.5) {
    const weekendPct = ((weekendTotal / allTimeTotal) * 100).toFixed(0);
    insights.push({
      type: 'warning',
      icon: '🎆',
      title: 'Weekend Spender Alert',
      desc: `${weekendPct}% of your spending (${formatCurrency(weekendTotal, currency)}) happens on weekends. Weekend impulse buying may be worth reviewing.`
    });
  }

  /* ─── 7. No spending this month ─── */
  if (thisMonthExpenses.length === 0 && expenses.length > 0) {
    insights.push({
      type: 'success',
      icon: '🌟',
      title: 'No Expenses This Month',
      desc: `You haven't recorded any expenses for ${now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} yet. Keep saving!`
    });
  }

  return insights;
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   RENDER INSIGHTS INTO DOM
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Load insights from PHP (with fallback) and render
 */
async function loadAndRenderInsights() {
  const container = document.getElementById('insights-container');
  if (!container) return;

  const btn = document.getElementById('refresh-insights-btn');
  if (btn) btn.classList.add('loading');

  // Get local insights first
  let insights = generateInsights();

  // Try PHP for additional server-side insights
  try {
    const expenses = getExpenses();
    const catTotals = getCategoryTotals(expenses);
    const phpResult = await getInsightsViaPhp({
      expenses,
      catTotals,
      budget: getBudget(),
      thisMonthTotal: getThisMonthTotal()
    });

    // Merge PHP insights if available
    if (phpResult.insights && Array.isArray(phpResult.insights)) {
      insights = [...insights, ...phpResult.insights];
    }
  } catch (e) {
    // PHP not available, use local only
  }

  // Render
  if (insights.length === 0) {
    container.innerHTML = `
      <div class="insights-empty">
        <p>Not enough data to generate insights yet.<br/>Add more expenses and check back!</p>
      </div>`;
  } else {
    container.innerHTML = insights.map((ins, i) => `
      <div class="insight-card ${ins.type}" style="animation-delay:${i * 50}ms">
        <div class="insight-card-top">
          <span class="insight-dot"></span>
          <div class="insight-title">${ins.title}</div>
        </div>
        <div class="insight-desc">${ins.desc}</div>
      </div>
    `).join('');
  }

  if (btn) btn.classList.remove('loading');
}
