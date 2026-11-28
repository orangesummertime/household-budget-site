// HomeLedger app: hash router, event wiring and chart calls.
// Everything runs from local files; the only storage is localStorage.
import { CATEGORIES, loadState, resetState, saveState, categoryOf } from './data.js';
import { drawBars, drawDonut, drawTrend } from './charts.js';
import { emptyTxRow, filterTransactions, txCountText, txRowDelete, viewBudgets, viewDashboard, viewGoals, viewReports, viewTransactions } from './views.js';

const ROUTES = {
  '/': viewDashboard,
  '/transactions': viewTransactions,
  '/budgets': viewBudgets,
  '/goals': viewGoals,
  '/reports': viewReports,
};

const TITLES = {
  '/': 'Dashboard', '/transactions': 'Transactions', '/budgets': 'Budgets',
  '/goals': 'Savings goals', '/reports': 'Reports',
};

let state = loadState();

// Transactions list state, kept across rerenders so a filter or search
// survives adding or deleting an expense.
let txCategory = '';
let txQuery = '';

function refreshTxTable() {
  const body = document.getElementById('tx-body');
  const count = document.getElementById('tx-count');
  if (!body) return;
  const rows = filterTransactions(state, txCategory, txQuery);
  body.innerHTML = rows.map(txRowDelete).join('') || emptyTxRow();
  if (count) count.textContent = txCountText(state, rows.length);
}

function chartData() {
  const el = document.getElementById('chart-data');
  try { return el ? JSON.parse(el.textContent) : {}; } catch { return {}; }
}

function drawCharts(route) {
  const data = chartData();
  const donut = document.getElementById('donut');
  if (donut) {
    drawDonut(donut, CATEGORIES.map(c => ({ value: data.byCat[c.id] || 0, color: c.color })));
  }
  const bars = document.getElementById('bars');
  if (bars) {
    if (route === '/reports') {
      drawBars(bars, [
        { label: 'Income', value: data.income, color: '#2f6f4f' },
        { label: 'Spent', value: data.spent, color: '#d98a3d' },
        { label: 'Saved', value: data.income - data.spent, color: '#4a7fb5' },
      ]);
    } else {
      const SHORT = { 'Dining out': 'Dining', 'Entertainment': 'Entertain.' };
      drawBars(bars, CATEGORIES.map(c => ({ label: SHORT[c.label] ?? c.label, value: data.byCat[c.id] || 0, color: c.color })));
    }
  }
  const trend = document.getElementById('trend');
  if (trend) {
    if (route === '/reports') {
      drawTrend(trend, data.months.map(m => ({ label: m.label, value: m.value })));
    } else {
      drawTrend(trend, data.weeks);
    }
  }
}

function render() {
  const hash = location.hash || '#/';
  const route = hash.slice(1) || '/';
  const view = ROUTES[route] ?? viewDashboard;
  document.getElementById('view').innerHTML = route === '/transactions'
    ? view(state, { category: txCategory, query: txQuery })
    : view(state);
  document.querySelectorAll('[data-nav]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
  });
  document.title = `${TITLES[route] ?? 'Dashboard'} · HomeLedger`;
  drawCharts(route);
  const first = document.querySelector('#view h1');
  if (first) first.setAttribute('tabindex', '-1');
}

function rerender() {
  saveState(state);
  render();
}

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (form.id === 'add-tx') {
    event.preventDefault();
    const fd = new FormData(form);
    const amount = Number(fd.get('amount'));
    const note = String(fd.get('note') || '').trim();
    const date = String(fd.get('date'));
    const category = String(fd.get('category'));
    const msg = document.getElementById('add-tx-msg');
    if (!note || !date || !categoryOf(category) || !(amount > 0)) {
      if (msg) msg.textContent = 'Fill in every field with a real amount to add the expense.';
      return;
    }
    state.transactions.push({
      id: `tx-${Date.now().toString(36)}`,
      date, note, category, amount: Math.round(amount * 100) / 100,
    });
    // Clear any filter/search so the new expense is visible at the top.
    txCategory = '';
    txQuery = '';
    rerender();
    const after = document.getElementById('add-tx-msg');
    if (after) after.textContent = `Added “${note}” — ${categoryOf(category).label}, $${amount.toFixed(2)}.`;
    return;
  }
  if (form.classList.contains('goal-add')) {
    event.preventDefault();
    const fd = new FormData(form);
    const amount = Number(fd.get('amount'));
    if (!(amount > 0)) return;
    const goal = state.goals.find(g => g.id === form.dataset.goal);
    if (!goal) return;
    goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
    rerender();
  }
});

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'goto') {
    location.hash = el.dataset.route;
  } else if (action === 'pay-bill') {
    const bill = state.bills.find(b => b.id === el.dataset.id);
    if (bill) { bill.paid = true; rerender(); }
  } else if (action === 'del-tx') {
    state.transactions = state.transactions.filter(tx => tx.id !== el.dataset.id);
    rerender();
  } else if (action === 'reset') {
    if (window.confirm('Reset the books to the November seed data? Your added transactions will be lost.')) {
      resetState();
      location.reload();
    }
  }
});

document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.matches('[data-action="edit-budget"]')) {
    const value = Number(el.value);
    if (value >= 0 && Number.isFinite(value)) {
      state.budgets[el.dataset.cat] = Math.round(value);
      rerender();
    }
  }
  if (el.id === 'tx-filter') {
    txCategory = el.value;
    refreshTxTable();
  }
});

document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'tx-search') {
    txQuery = el.value;
    refreshTxTable();
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => drawCharts((location.hash || '#/').slice(1) || '/'));

render();
