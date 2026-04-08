/**
 * SPENDSMART – Storage Module
 * Handles all localStorage read/write operations
 * and PHP AJAX calls (Fetch API)
 */

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CONSTANTS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const STORAGE_KEYS = {
  EXPENSES: 'ss_expenses',
  CATEGORIES: 'ss_categories',
  BUDGET: 'ss_budget',
  SETTINGS: 'ss_settings'
};

const DEFAULT_CATEGORIES = [
  { id: 'food',        name: 'Food',        emoji: '🍕', color: '#ef4444' },
  { id: 'travel',      name: 'Travel',      emoji: '✈️', color: '#3b82f6' },
  { id: 'bills',       name: 'Bills',       emoji: '⚡', color: '#f59e0b' },
  { id: 'shopping',    name: 'Shopping',    emoji: '🛍️', color: '#ec4899' },
  { id: 'healthcare',  name: 'Healthcare',  emoji: '🏥', color: '#10b981' },
  { id: 'education',   name: 'Education',   emoji: '📚', color: '#8b5cf6' },
  { id: 'entertainment', name: 'Entertainment', emoji: '🎬', color: '#06b6d4' },
  { id: 'other',       name: 'Other',       emoji: '💼', color: '#94a3b8' }
];

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   EXPENSES
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Get all expenses from localStorage
 * @returns {Array} expenses
 */
function getExpenses() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES)) || [];
  } catch {
    return [];
  }
}

/**
 * Save expenses array to localStorage
 * @param {Array} expenses
 */
function saveExpenses(expenses) {
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
}

/**
 * Add a new expense
 * @param {Object} expenseData - { amount, category, date, description }
 * @returns {Object} created expense with id
 */
function addExpense(expenseData) {
  const expenses = getExpenses();
  const newExpense = {
    id: generateId(),
    amount: parseFloat(expenseData.amount),
    category: expenseData.category,
    date: expenseData.date,
    description: expenseData.description || '',
    createdAt: new Date().toISOString()
  };
  expenses.unshift(newExpense); // add to front
  saveExpenses(expenses);
  return newExpense;
}

/**
 * Update an existing expense by ID
 * @param {string} id
 * @param {Object} updatedData
 * @returns {Object|null} updated expense or null
 */
function updateExpense(id, updatedData) {
  const expenses = getExpenses();
  const idx = expenses.findIndex(e => e.id === id);
  if (idx === -1) return null;
  expenses[idx] = {
    ...expenses[idx],
    amount: parseFloat(updatedData.amount),
    category: updatedData.category,
    date: updatedData.date,
    description: updatedData.description || '',
    updatedAt: new Date().toISOString()
  };
  saveExpenses(expenses);
  return expenses[idx];
}

/**
 * Delete an expense by ID
 * @param {string} id
 * @returns {boolean}
 */
function deleteExpense(id) {
  let expenses = getExpenses();
  const before = expenses.length;
  expenses = expenses.filter(e => e.id !== id);
  saveExpenses(expenses);
  return expenses.length < before;
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CATEGORIES
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Get all categories (predefined + custom)
 * @returns {Array}
 */
function getCategories() {
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES));
  // Merge defaults with any custom ones
  if (!stored) {
    saveCategories(DEFAULT_CATEGORIES);
    return DEFAULT_CATEGORIES;
  }
  return stored;
}

function saveCategories(cats) {
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(cats));
}

/**
 * Add a custom category
 * @param {string} name
 * @param {string} emoji
 * @returns {Object} new category
 */
function addCategory(name, emoji = '💡') {
  const cats = getCategories();
  const exists = cats.find(c => c.name.toLowerCase() === name.toLowerCase());
  if (exists) return null;
  const colors = ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#06b6d4', '#8b5cf6'];
  const newCat = {
    id: 'cat_' + generateId(),
    name: name.trim(),
    emoji: emoji || '💡',
    color: colors[cats.length % colors.length],
    custom: true
  };
  cats.push(newCat);
  saveCategories(cats);
  return newCat;
}

/**
 * Delete a custom category
 * @param {string} id
 */
function deleteCategory(id) {
  const cats = getCategories().filter(c => c.id !== id || !c.custom);
  saveCategories(cats);
}

/**
 * Find a category object by id
 * @param {string} id
 * @returns {Object|undefined}
 */
function findCategory(id) {
  return getCategories().find(c => c.id === id);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   BUDGET
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Get current budget
 * @returns {number}
 */
function getBudget() {
  return parseFloat(localStorage.getItem(STORAGE_KEYS.BUDGET)) || 0;
}

/**
 * Set budget
 * @param {number} amount
 */
function setBudget(amount) {
  localStorage.setItem(STORAGE_KEYS.BUDGET, parseFloat(amount).toString());
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SETTINGS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function getSettings() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)) || {
    darkMode: true,
    currency: '₹'
  };
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ANALYTICS HELPERS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Get expenses for a specific month (YYYY-MM)
 * @param {string} monthKey - e.g. "2026-04"
 * @returns {Array}
 */
function getExpensesByMonth(monthKey) {
  return getExpenses().filter(e => e.date && e.date.startsWith(monthKey));
}

/**
 * Get total for a list of expenses
 * @param {Array} expenses
 * @returns {number}
 */
function getTotal(expenses) {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

/**
 * Get category-wise totals
 * @param {Array} expenses
 * @returns {Object} { categoryId: total }
 */
function getCategoryTotals(expenses) {
  const totals = {};
  expenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  return totals;
}

/**
 * Get last N months as YYYY-MM strings
 * @param {number} n
 * @returns {Array<string>}
 */
function getLastNMonths(n) {
  const result = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return result;
}

/**
 * Predict next month spend based on avg of last 3 months
 * @returns {number}
 */
function predictNextMonth() {
  const months = getLastNMonths(3);
  const totals = months.map(m => getTotal(getExpensesByMonth(m)));
  const nonZero = totals.filter(t => t > 0);
  if (nonZero.length === 0) return 0;
  return Math.round(nonZero.reduce((s, t) => s + t, 0) / nonZero.length);
}

/**
 * Get this month's total
 * @returns {number}
 */
function getThisMonthTotal() {
  const now = new Date();
  const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return getTotal(getExpensesByMonth(key));
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   PHP AJAX CALLS (FETCH API)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Send expense data to PHP for validation/processing
 * Falls back to local-only if PHP unavailable
 * @param {string} endpoint
 * @param {Object} payload
 * @returns {Promise<Object>}
 */
async function phpRequest(endpoint, payload) {
  try {
    const response = await fetch(`api/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    // PHP not available (direct file open) – return local fallback
    console.warn(`PHP endpoint unavailable (${endpoint}), using local fallback.`);
    return { success: true, local: true, message: 'Local mode' };
  }
}

/**
 * Process expense via PHP (validate + optionally save JSON)
 * @param {Object} expenseData
 * @returns {Promise<Object>}
 */
async function processExpenseViaPhp(expenseData) {
  return await phpRequest('process_expense.php', expenseData);
}

/**
 * Get AI insights via PHP
 * @param {Object} analyticsData
 * @returns {Promise<Object>}
 */
async function getInsightsViaPhp(analyticsData) {
  return await phpRequest('insights.php', analyticsData);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   EXPORT
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Generate and download CSV of all expenses
 * @param {string} currency - currency symbol
 */
function exportToCSV(currency = '₹') {
  const expenses = getExpenses();
  if (expenses.length === 0) {
    showToast('No expenses to export', 'warning');
    return;
  }
  const cats = getCategories();
  const catMap = {};
  cats.forEach(c => catMap[c.id] = c.name);

  const headers = ['ID', 'Date', 'Category', 'Description', `Amount (${currency})`];
  const rows = expenses.map(e => [
    e.id,
    e.date,
    catMap[e.category] || e.category,
    `"${(e.description || '').replace(/"/g, '""')}"`,
    e.amount.toFixed(2)
  ]);

  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `spendsmart_expenses_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast('✅ Expenses exported as CSV!', 'success');
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   UTILITIES
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function formatCurrency(amount, currency = '₹') {
  return `${currency}${amount.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 })}`;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Validate expense input fields
 * @param {Object} data
 * @returns {string|null} error message or null
 */
function validateExpense(data) {
  if (!data.amount || isNaN(data.amount) || parseFloat(data.amount) <= 0) {
    return 'Amount must be a positive number.';
  }
  if (!data.date) return 'Please select a date.';
  if (!data.category) return 'Please select a category.';
  const date = new Date(data.date);
  if (isNaN(date.getTime())) return 'Invalid date.';
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + 1);
  if (date > maxDate) return 'Date is too far in the future.';
  return null;
}

// Toast function (used in storage.js too)
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}
