/**
 * SPENDSMART – Main Dashboard Controller
 * Handles: app init, navigation, CRUD, UI updates,
 *          filters, search, dark mode, animations
 */

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   STATE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
let currentSection = 'overview';
let editingExpenseId = null;
let filterState = { category: '', dateFrom: '', dateTo: '' };

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   APP INIT
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initBgCanvas();
  initDarkMode();
  initTopbarDate();
  initNavigation();
  initExpenseModal();
  initGlobalSearch();
  initMobileSidebar();
  initSettings();
  loadDashboard();
});

/* ── Loader ── */
function initLoader() {
  const loader = document.getElementById('app-loader');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('fade-out');
    setTimeout(() => loader.remove(), 700);
  }, 900);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CANVAS BACKGROUND (Dashboard)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function initBgCanvas() {
  const canvas = document.getElementById('app-bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function isDark() {
    return document.getElementById('app-body').classList.contains('dark-mode');
  }

  function randomBetween(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // ── Draw helpers ──
  function drawCurrencySymbol(ctx, size, label) {
    ctx.font = `bold ${Math.round(size * 0.85)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label || '₹', 0, 0);
  }
  function drawBarChart(ctx, size) {
    const w = size * 0.22, gap = size * 0.08;
    const heights = [0.5, 0.85, 0.35, 0.65, 0.45];
    const totalW = heights.length * (w + gap) - gap;
    let x = -totalW / 2;
    heights.forEach(h => {
      const barH = size * h;
      ctx.beginPath();
      ctx.rect(x, -barH / 2, w, barH);
      ctx.fill();
      x += w + gap;
    });
  }
  function drawTrendArrow(ctx, size) {
    const s = size * 0.4;
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.4);
    ctx.lineTo(-s * 0.1, -s * 0.4);
    ctx.lineTo(s * 0.5, -s * 0.8);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = size * 0.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.5, -s * 0.8);
    ctx.lineTo(s * 0.15, -s * 0.5);
    ctx.lineTo(s * 0.8, -s * 0.55);
    ctx.closePath();
    ctx.fill();
  }
  function drawCoin(ctx, size) {
    const r = size * 0.38;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = size * 0.09;
    ctx.stroke();
    ctx.font = `bold ${Math.round(r * 0.88)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('₹', 0, 1);
  }
  function drawReceipt(ctx, size) {
    const w = size * 0.55, h = size * 0.75;
    const lw1 = size * 0.3, lw2 = size * 0.2;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = size * 0.07;
    ctx.lineJoin = 'round';
    ctx.strokeRect(-w/2, -h/2, w, h);
    const lineYs = [-h/2 + h*0.2, -h/2 + h*0.38, -h/2 + h*0.56, -h/2 + h*0.74];
    lineYs.forEach((ly, i) => {
      ctx.beginPath();
      ctx.moveTo(-lw1/2, ly);
      ctx.lineTo((i % 2 === 0 ? lw1 : lw2)/2, ly);
      ctx.stroke();
    });
  }
  function drawPieSlice(ctx, size) {
    const r = size * 0.38;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = size * 0.09;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, -Math.PI/2, -Math.PI/2 + 2.2);
    ctx.closePath();
    ctx.globalAlpha *= 0.5;
    ctx.fill();
    ctx.globalAlpha /= 0.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();
  }

  const TYPES = [
    { draw: drawCurrencySymbol, label: '₹' },
    { draw: drawCurrencySymbol, label: '$' },
    { draw: drawBarChart },
    { draw: drawTrendArrow },
    { draw: drawCoin },
    { draw: drawReceipt },
    { draw: drawPieSlice },
    { draw: drawCurrencySymbol, label: '%' },
  ];

  const PARTICLE_COUNT = 22;
  const particles = [];

  function createParticle() {
    const type = pick(TYPES);
    return {
      x: randomBetween(0, canvas.width),
      y: randomBetween(0, canvas.height),
      size: randomBetween(12, 30),
      vx: randomBetween(-0.15, 0.15),
      vy: randomBetween(-0.22, -0.07),
      alpha: randomBetween(0.04, 0.1),
      alphaDelta: randomBetween(0.0003, 0.0008) * (Math.random() > 0.5 ? 1 : -1),
      rotation: randomBetween(0, Math.PI * 2),
      rotationSpeed: randomBetween(-0.003, 0.003),
      type,
    };
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(createParticle());

  function getColor() {
    return isDark() ? 'rgba(96,165,250,1)' : 'rgba(30,64,175,1)';
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const color = getColor();

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.alpha += p.alphaDelta;
      if (p.alpha > 0.11 || p.alpha < 0.03) {
        p.alphaDelta *= -1;
        p.alpha = Math.max(0.03, Math.min(0.11, p.alpha));
      }
      if (p.y < -60) { p.y = canvas.height + 60; p.x = randomBetween(0, canvas.width); }
      if (p.x < -60) p.x = canvas.width + 60;
      if (p.x > canvas.width + 60) p.x = -60;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      if (p.type.label) drawCurrencySymbol(ctx, p.size, p.type.label);
      else p.type.draw(ctx, p.size);
      ctx.restore();
    });

    requestAnimationFrame(animate);
  }
  animate();
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   DARK MODE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function initDarkMode() {
  const body = document.getElementById('app-body');
  const settings = getSettings();
  const dmCheckbox = document.getElementById('dark-mode-checkbox');
  const dmToggle = document.getElementById('dark-mode-toggle');
  const dmIcon = document.getElementById('dm-icon');
  const dmLabel = document.getElementById('dm-label');

  // Apply stored dark mode preference
  if (settings.darkMode) {
    body.classList.add('dark-mode');
    if (dmCheckbox) dmCheckbox.checked = true;
  } else {
    body.classList.remove('dark-mode');
    if (dmCheckbox) dmCheckbox.checked = false;
    updateDmToggleUI(false);
  }

  const sunSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
  const moonSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  function updateDmToggleUI(isDark) {
    if (dmIcon) dmIcon.innerHTML = isDark ? sunSvg : moonSvg;
    if (dmLabel) dmLabel.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  }
  updateDmToggleUI(settings.darkMode);

  function toggleDark(isDark) {
    body.classList.toggle('dark-mode', isDark);
    const s = getSettings();
    s.darkMode = isDark;
    saveSettings(s);
    updateDmToggleUI(isDark);
    if (dmCheckbox) dmCheckbox.checked = isDark;
    // Re-render charts for color contrast
    setTimeout(() => updateAllCharts(getExpenses()), 100);
  }

  if (dmToggle) {
    dmToggle.addEventListener('click', () => {
      const isDark = !body.classList.contains('dark-mode');
      toggleDark(isDark);
    });
  }
  if (dmCheckbox) {
    dmCheckbox.addEventListener('change', () => toggleDark(dmCheckbox.checked));
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   TOPBAR DATE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function initTopbarDate() {
  const el = document.getElementById('topbar-date');
  if (el) {
    el.textContent = new Date().toLocaleDateString('en-IN', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   NAVIGATION
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function initNavigation() {
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const section = link.dataset.section;
      navigateTo(section);
      // Close mobile sidebar
      document.getElementById('sidebar').classList.remove('open');
    });
  });

  document.getElementById('view-all-link')?.addEventListener('click', e => {
    e.preventDefault();
    navigateTo('expenses');
  });
}

function navigateTo(section) {
  currentSection = section;

  // Update nav links
  document.querySelectorAll('.sidebar-link').forEach(l => {
    l.classList.toggle('active', l.dataset.section === section);
  });

  // Show/hide sections
  document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(`section-${section}`);
  if (target) target.classList.add('active');

  // Update page title
  const titles = {
    overview: 'Overview', expenses: 'Expenses', analytics: 'Analytics',
    insights: 'AI Insights', budget: 'Budget & Categories', settings: 'Settings'
  };
  document.getElementById('page-title').textContent = titles[section] || section;

  // Section-specific loading
  if (section === 'insights') loadAndRenderInsights();
  if (section === 'analytics') {
    renderBarChart('analytics-bar-chart', 'analyticsBar', 12);
    renderPieChart('analytics-pie-chart', 'analyticsPie', getExpenses());
    renderTopCategories('top-categories-list', getExpenses());
  }
  if (section === 'budget') renderBudgetSection();
  if (section === 'expenses') renderAllExpenses(getExpenses());
}

/* Mobile sidebar */
function initMobileSidebar() {
  const toggle = document.getElementById('mobile-toggle');
  const sidebar = document.getElementById('sidebar');
  if (toggle) {
    toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  }
  // Close on outside click
  document.getElementById('main-content')?.addEventListener('click', () => {
    sidebar.classList.remove('open');
  });
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   LOAD DASHBOARD (OVERVIEW)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function loadDashboard() {
  const expenses = getExpenses();
  updateStatCards(expenses);
  renderRecentExpenses(expenses.slice(0, 5));
  updateAllCharts(expenses);
  populateCategoryDropdowns();
  renderBudgetSection();
  renderCategoriesList();

  // Export button
  document.getElementById('export-csv-btn')?.addEventListener('click', () => exportToCSV(getSettings().currency));
  document.getElementById('refresh-insights-btn')?.addEventListener('click', loadAndRenderInsights);
  document.getElementById('apply-filter-btn')?.addEventListener('click', applyFilters);
  document.getElementById('clear-filter-btn')?.addEventListener('click', clearFilters);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   STAT CARDS UPDATE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function updateStatCards(expenses) {
  const currency = getSettings().currency || '₹';
  const budget = getBudget();
  const thisMonthTotal = getThisMonthTotal();
  const remaining = budget - thisMonthTotal;
  const prediction = predictNextMonth();

  animateValue('stat-budget', budget, currency);
  animateValue('stat-total', thisMonthTotal, currency);
  animateValue('stat-remaining', Math.max(0, remaining), currency);
  animateValue('stat-prediction', prediction, currency);

  updateBudgetProgress(thisMonthTotal, budget);
}

function animateValue(elId, target, currency = '₹') {
  const el = document.getElementById(elId);
  if (!el) return;
  let start = 0;
  const duration = 800;
  const startTime = Date.now();
  const step = () => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value = Math.floor(progress * target);
    el.textContent = formatCurrency(progress >= 1 ? target : value, currency);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function updateBudgetProgress(spent, budget) {
  const fill = document.getElementById('budget-progress-fill');
  const label = document.getElementById('budget-percent-label');
  const alert = document.getElementById('budget-alert-msg');
  if (!fill) return;

  if (budget <= 0) {
    fill.style.width = '0%';
    if (label) label.textContent = 'No budget set';
    return;
  }

  const pct = Math.min((spent / budget) * 100, 100);
  fill.style.width = pct + '%';
  if (label) label.textContent = pct.toFixed(1) + '%';

  fill.classList.remove('warning', 'danger');
  const glow = fill.querySelector('.progress-glow');

  if (pct >= 100) {
    fill.classList.add('danger');
    if (glow) glow.style.background = '#ef4444';
    if (alert) {
      alert.classList.remove('hidden');
      alert.textContent = `⚠️ You've exceeded your monthly budget by ${formatCurrency(spent - budget, getSettings().currency)}!`;
    }
  } else if (pct >= 80) {
    fill.classList.add('warning');
    if (glow) glow.style.background = '#f97316';
    if (alert) {
      alert.classList.remove('hidden');
      alert.textContent = `⚠️ You've used ${pct.toFixed(0)}% of your monthly budget. ${formatCurrency(budget - spent, getSettings().currency)} remaining.`;
    }
  } else {
    if (alert) alert.classList.add('hidden');
    if (glow) glow.style.background = '#8b5cf6';
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   EXPENSE LIST RENDERING
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function buildExpenseHTML(expense, currency = '₹') {
  const cat = findCategory(expense.category) || { name: expense.category, emoji: '', color: '#64748b' };
  const editIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
  const delIcon  = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
  const label = cat.emoji ? `${cat.emoji} ${cat.name}` : cat.name;
  return `
    <div class="expense-item" data-id="${expense.id}">
      <div class="ei-icon" style="background:${cat.color}22; color:${cat.color}">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
      </div>
      <div class="ei-info">
        <div class="ei-desc">${escapeHtml(expense.description) || label}</div>
        <div class="ei-meta">${label} &bull; ${formatDate(expense.date)}</div>
      </div>
      <span class="ei-amount">&minus;${formatCurrency(expense.amount, currency)}</span>
      <div class="ei-actions">
        <button class="ei-btn edit" onclick="openEditModal('${expense.id}')" title="Edit">${editIcon}</button>
        <button class="ei-btn delete" onclick="handleDeleteExpense('${expense.id}')" title="Delete">${delIcon}</button>
      </div>
    </div>
  `;
}

function renderRecentExpenses(expenses) {
  const container = document.getElementById('recent-expenses-list');
  if (!container) return;
  const currency = getSettings().currency || '₹';
  if (expenses.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><p>No expenses yet. Add your first expense!</p></div>`;
    return;
  }
  container.innerHTML = expenses.map(e => buildExpenseHTML(e, currency)).join('');
}

function renderAllExpenses(expenses) {
  const container = document.getElementById('all-expenses-list');
  if (!container) return;
  const currency = getSettings().currency || '₹';
  if (expenses.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div><p>No expenses found. Try adjusting your filters.</p></div>`;
    return;
  }
  container.innerHTML = expenses.map(e => buildExpenseHTML(e, currency)).join('');
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   EXPENSE MODAL (ADD / EDIT)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function initExpenseModal() {
  const overlay = document.getElementById('expense-modal-overlay');
  const form = document.getElementById('expense-form');
  const addBtn = document.getElementById('add-expense-btn');
  const closeBtn = document.getElementById('modal-close-btn');
  const cancelBtn = document.getElementById('modal-cancel-btn');

  // Set today's date as default
  const dateInput = document.getElementById('expense-date');
  if (dateInput) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  addBtn?.addEventListener('click', openAddModal);
  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);
  overlay?.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

  // Keyboard escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  form?.addEventListener('submit', handleExpenseSubmit);
}

function openAddModal() {
  editingExpenseId = null;
  document.getElementById('modal-title').textContent = 'Add Expense';
  document.getElementById('modal-submit-text').textContent = 'Add Expense';
  document.getElementById('expense-id').value = '';
  document.getElementById('expense-form').reset();
  document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];
  populateCategoryDropdowns();
  openModal();
}

function openEditModal(id) {
  const expense = getExpenses().find(e => e.id === id);
  if (!expense) return;
  editingExpenseId = id;
  document.getElementById('modal-title').textContent = 'Edit Expense';
  document.getElementById('modal-submit-text').textContent = 'Save Changes';
  document.getElementById('expense-id').value = id;
  document.getElementById('expense-amount').value = expense.amount;
  document.getElementById('expense-date').value = expense.date;
  document.getElementById('expense-description').value = expense.description || '';
  populateCategoryDropdowns(expense.category);
  openModal();
}

function openModal() {
  document.getElementById('expense-modal-overlay').classList.add('open');
  document.getElementById('expense-amount').focus();
}

function closeModal() {
  document.getElementById('expense-modal-overlay').classList.remove('open');
  editingExpenseId = null;
}

async function handleExpenseSubmit(e) {
  e.preventDefault();
  const submitBtn = document.getElementById('modal-submit-btn');
  const submitText = document.getElementById('modal-submit-text');
  const spinner = document.getElementById('modal-spinner');

  const data = {
    amount: document.getElementById('expense-amount').value,
    date: document.getElementById('expense-date').value,
    category: document.getElementById('expense-category').value,
    description: document.getElementById('expense-description').value
  };

  // Validate
  const error = validateExpense(data);
  if (error) {
    showToast(error, 'error');
    return;
  }

  // Show spinner
  submitText.classList.add('hidden');
  spinner.classList.remove('hidden');
  submitBtn.disabled = true;

  try {
    // Send to PHP for optional validation/storage
    await processExpenseViaPhp(data);

    if (editingExpenseId) {
      updateExpense(editingExpenseId, data);
      showToast('✅ Expense updated successfully!', 'success');
    } else {
      addExpense(data);
      showToast('✅ Expense added successfully!', 'success');
    }

    closeModal();
    refreshDashboard();
  } catch (err) {
    showToast('Something went wrong. Please try again.', 'error');
  } finally {
    submitText.classList.remove('hidden');
    spinner.classList.add('hidden');
    submitBtn.disabled = false;
  }
}

async function handleDeleteExpense(id) {
  // Micro-interaction: fade out the item
  const item = document.querySelector(`.expense-item[data-id="${id}"]`);
  if (item) {
    item.style.transition = 'all 0.3s ease';
    item.style.opacity = '0';
    item.style.transform = 'translateX(40px)';
    await new Promise(r => setTimeout(r, 300));
  }

  deleteExpense(id);
  showToast('🗑️ Expense deleted.', 'warning');
  refreshDashboard();
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   REFRESH DASHBOARD
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function refreshDashboard() {
  const expenses = getExpenses();
  updateStatCards(expenses);
  renderRecentExpenses(expenses.slice(0, 5));
  updateAllCharts(expenses);
  if (currentSection === 'expenses') {
    applyFilters();
  }
  if (currentSection === 'budget') renderBudgetSection();
  if (currentSection === 'insights') loadAndRenderInsights();
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   POPULATE CATEGORY DROPDOWNS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function populateCategoryDropdowns(selectedId = '') {
  const cats = getCategories();
  const opts = cats.map(c =>
    `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${c.emoji} ${c.name}</option>`
  ).join('');

  const modalSelect = document.getElementById('expense-category');
  if (modalSelect) modalSelect.innerHTML = opts;

  const filterSelect = document.getElementById('filter-category');
  if (filterSelect) {
    filterSelect.innerHTML = `<option value="">All Categories</option>` + opts;
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SEARCH & FILTERS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function initGlobalSearch() {
  const input = document.getElementById('global-search');
  if (!input) return;

  let debounceTimer;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const query = input.value.trim().toLowerCase();
      if (!query) return renderRecentExpenses(getExpenses().slice(0, 5));

      // Switch to expenses section for search results
      navigateTo('expenses');
      const results = getExpenses().filter(e =>
        e.description?.toLowerCase().includes(query) ||
        e.category?.toLowerCase().includes(query) ||
        e.amount?.toString().includes(query)
      );
      renderAllExpenses(results);
    }, 300);
  });
}

function applyFilters() {
  const catFilter = document.getElementById('filter-category')?.value || '';
  const dateFrom = document.getElementById('filter-date-from')?.value || '';
  const dateTo = document.getElementById('filter-date-to')?.value || '';
  filterState = { category: catFilter, dateFrom, dateTo };

  let expenses = getExpenses();
  if (catFilter) expenses = expenses.filter(e => e.category === catFilter);
  if (dateFrom) expenses = expenses.filter(e => e.date >= dateFrom);
  if (dateTo) expenses = expenses.filter(e => e.date <= dateTo);

  renderAllExpenses(expenses);
}

function clearFilters() {
  ['filter-category', 'filter-date-from', 'filter-date-to'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  filterState = { category: '', dateFrom: '', dateTo: '' };
  renderAllExpenses(getExpenses());
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   BUDGET SECTION
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function renderBudgetSection() {
  const currency = getSettings().currency || '₹';
  const budget = getBudget();
  const spent = getThisMonthTotal();
  const remaining = budget - spent;
  const prediction = predictNextMonth();

  const budgetInput = document.getElementById('budget-amount-input');
  if (budgetInput && budget > 0) budgetInput.value = budget;

  setText('bsc-budget', formatCurrency(budget, currency));
  setText('bsc-spent', formatCurrency(spent, currency));
  const remainEl = document.getElementById('bsc-remaining');
  if (remainEl) {
    remainEl.textContent = formatCurrency(Math.abs(remaining), currency) + (remaining < 0 ? ' (over)' : '');
    remainEl.className = remaining >= 0 ? 'positive' : 'negative';
  }
  setText('bsc-prediction', formatCurrency(prediction, currency));

  // Budget save button
  const saveBtn = document.getElementById('save-budget-btn');
  if (saveBtn && !saveBtn._bound) {
    saveBtn._bound = true;
    saveBtn.addEventListener('click', () => {
      const val = parseFloat(document.getElementById('budget-amount-input').value);
      if (isNaN(val) || val < 0) {
        showToast('Please enter a valid budget amount.', 'error');
        return;
      }
      setBudget(val);
      refreshDashboard();
      showToast(`✅ Budget set to ${formatCurrency(val, currency)}`, 'success');
    });
  }

  renderCategoriesList();
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CATEGORIES LIST
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function renderCategoriesList() {
  const container = document.getElementById('categories-list');
  if (!container) return;
  const cats = getCategories();

  container.innerHTML = cats.map(cat => `
    <span class="category-chip">
      ${cat.emoji} ${cat.name}
      ${cat.custom ? `<span class="category-chip-delete" onclick="removeCategoryById('${cat.id}')">✕</span>` : ''}
    </span>
  `).join('');

  // Add category button
  const addCatBtn = document.getElementById('add-category-btn');
  if (addCatBtn && !addCatBtn._bound) {
    addCatBtn._bound = true;
    addCatBtn.addEventListener('click', () => {
      const name = document.getElementById('new-category-input').value.trim();
      const emoji = document.getElementById('new-category-emoji').value.trim() || '💡';
      if (!name) { showToast('Please enter a category name.', 'error'); return; }
      const result = addCategory(name, emoji);
      if (!result) { showToast('Category already exists.', 'warning'); return; }
      document.getElementById('new-category-input').value = '';
      document.getElementById('new-category-emoji').value = '';
      renderCategoriesList();
      populateCategoryDropdowns();
      showToast(`✅ Category "${name}" added!`, 'success');
    });
  }
}

function removeCategoryById(id) {
  deleteCategory(id);
  renderCategoriesList();
  populateCategoryDropdowns();
  showToast('Category removed.', 'info');
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SETTINGS SECTION
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function initSettings() {
  // Currency select
  const currencySelect = document.getElementById('currency-select');
  if (currencySelect) {
    currencySelect.value = getSettings().currency || '₹';
    currencySelect.addEventListener('change', () => {
      const s = getSettings();
      s.currency = currencySelect.value;
      saveSettings(s);
      refreshDashboard();
      showToast(`✅ Currency changed to ${currencySelect.value}`, 'success');
    });
  }

  // Clear all data
  document.getElementById('clear-all-data-btn')?.addEventListener('click', () => {
    if (confirm('⚠️ Are you sure you want to delete ALL data? This cannot be undone!')) {
      localStorage.removeItem('ss_expenses');
      localStorage.removeItem('ss_categories');
      localStorage.removeItem('ss_budget');
      refreshDashboard();
      showToast('All data cleared.', 'warning');
    }
  });

  // Export from settings
  document.getElementById('export-settings-csv')?.addEventListener('click', () => {
    exportToCSV(getSettings().currency);
  });
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   UTILITIES
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
