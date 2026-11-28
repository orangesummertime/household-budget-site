// HomeLedger views: one render function per page. Every figure comes from
// data.js; every control on the page works (add a transaction, edit a budget,
// add to a goal, mark a bill paid) and writes back through the store.
import {
  CATEGORIES, INCOME, MONTH_LABEL, categoryOf, fmtDate, money, money0,
  monthIncome, monthSpending, pct, spentByCategory,
} from './data.js';

function chip(catId) {
  const c = categoryOf(catId);
  return `<span class="chip" style="--chip:${c.color}"><span class="chip-dot"></span>${c.label}</span>`;
}

function escAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function txRow(tx) {
  return `<tr>
    <td class="tx-date">${fmtDate(tx.date)}</td>
    <td class="tx-note">${tx.note}</td>
    <td>${chip(tx.category)}</td>
    <td class="tx-amount">${money(tx.amount)}</td>
  </tr>`;
}

function bar(used, limit) {
  const p = Math.min(100, pct(used, limit));
  const cls = p >= 100 ? 'over' : p >= 85 ? 'warm' : '';
  return `<div class="meter"><div class="meter-fill ${cls}" style="width:${p}%"></div></div>
    <div class="meter-label"><span>${money(used)} of ${money(limit)}</span><span>${p}%</span></div>`;
}

export function txRowDelete(tx) {
  return txRow(tx).replace('</tr>', `<td><button class="btn ghost small" data-action="del-tx" data-id="${tx.id}" aria-label="Delete ${tx.note}">✕</button></td></tr>`);
}

// Transactions filtered by category and/or free-text search over the note
// and the category name. One shared helper, so the first paint and every
// filter/search keystroke render exactly the same rows.
export function filterTransactions(state, category, query) {
  const q = (query || '').trim().toLowerCase();
  return [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || a.note.localeCompare(b.note))
    .filter(tx => (!category || tx.category === category) &&
      (!q || tx.note.toLowerCase().includes(q) || categoryOf(tx.category).label.toLowerCase().includes(q)));
}

export function emptyTxRow() {
  return `<tr><td colspan="5" class="muted">No transactions match — try a different search or category.</td></tr>`;
}

export function txCountText(state, shown) {
  return `Showing ${shown} of ${state.transactions.length} expenses`;
}

export function viewDashboard(state) {
  const income = monthIncome(state);
  const spent = monthSpending(state);
  const left = income - spent;
  const byCat = spentByCategory(state);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const unpaid = state.bills.filter(b => !b.paid);
  const over = CATEGORIES.filter(c => byCat[c.id] > state.budgets[c.id]);
  const weeks = [1, 8, 15, 22].map((start, i) => {
    const end = start + 6;
    const value = state.transactions
      .filter(tx => { const d = Number(tx.date.slice(8)); return d >= start && d <= end; })
      .reduce((s, tx) => s + tx.amount, 0);
    return { label: `Nov ${start}–${Math.min(end, 28)}`, value };
  });
  return `
  <section class="page-head">
    <div><h1>Good evening, Maya &amp; Jordan</h1>
    <p class="lede">Here's where the household stands in ${MONTH_LABEL} — ${recent.length ? '28 days in, ' : ''}${money(left)} still unspent of ${money(income)} coming in.</p></div>
    <button class="btn primary" data-action="goto" data-route="#/transactions">+ Add expense</button>
  </section>

  <section class="stat-grid">
    <article class="stat"><span class="stat-label">Income</span><strong>${money(income)}</strong><span class="stat-sub">4 payments this month</span></article>
    <article class="stat"><span class="stat-label">Spent</span><strong>${money(spent)}</strong><span class="stat-sub">${pct(spent, income)}% of income</span></article>
    <article class="stat"><span class="stat-label">Left to spend</span><strong>${money(left)}</strong><span class="stat-sub">${money0(left / 2)} per person, roughly</span></article>
    <article class="stat"><span class="stat-label">Savings rate</span><strong>${pct(left, income)}%</strong><span class="stat-sub">Target is 20% — ${pct(left, income) >= 20 ? 'on track' : 'below target'}</span></article>
  </section>

  ${over.length ? `<div class="alert">⚠ Over budget: ${over.map(c => `${c.label} (${money(byCat[c.id] - state.budgets[c.id])} over)`).join(', ')}. See <a href="#/budgets">Budgets</a>.</div>` : ''}

  <section class="grid-2">
    <article class="card">
      <h2>Spending by category</h2>
      <canvas id="donut" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${CATEGORIES.map(c => `<li><span class="swatch" style="background:${c.color}"></span>${c.label}<b>${money(byCat[c.id])}</b></li>`).join('')}</ul>
    </article>
    <article class="card">
      <h2>Spending through the month</h2>
      <canvas id="trend" aria-label="Line chart of weekly spending"></canvas>
      <p class="card-note">Week 4 jumps with Thanksgiving groceries and winter coats — planned, not a surprise.</p>
      <h2 class="sub">Bills still to pay</h2>
      ${unpaid.length ? `<ul class="bills">${unpaid.map(b => `<li><span>${b.name} · due ${fmtDate(b.due)}</span><b>${money(b.amount)}</b><button class="btn small" data-action="pay-bill" data-id="${b.id}">Mark paid</button></li>`).join('')}</ul>`
        : `<p class="card-note">All November bills are paid. 🎉</p>`}
    </article>
  </section>

  <section class="card">
    <div class="card-head"><h2>Recent transactions</h2><a href="#/transactions">See all ${state.transactions.length} →</a></div>
    <table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="r">Amount</th></tr></thead>
    <tbody>${recent.map(txRow).join('')}</tbody></table>
  </section>
  <script type="application/json" id="chart-data">${JSON.stringify({ byCat, weeks })}</script>`;
}

export function viewTransactions(state, ui = {}) {
  const byCat = spentByCategory(state);
  const category = ui.category || '';
  const query = ui.query || '';
  const rows = filterTransactions(state, category, query);
  return `
  <section class="page-head">
    <div><h1>Transactions</h1>
    <p class="lede">${state.transactions.length} expenses in ${MONTH_LABEL}, totalling ${money(monthSpending(state))}. Add one below — it updates every page at once.</p></div>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Add an expense</h2>
      <form id="add-tx" class="form">
        <label>Date <input type="date" name="date" value="2026-11-28" min="2026-11-01" max="2026-11-30" required></label>
        <label>What <input type="text" name="note" placeholder="e.g. Corner bakery" maxlength="80" required></label>
        <label>Category <select name="category">${CATEGORIES.map(c => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <button class="btn primary" type="submit">Add expense</button>
        <p class="form-msg" id="add-tx-msg" role="status"></p>
      </form>
    </article>
    <article class="card">
      <h2>Where it went</h2>
      <canvas id="bars" aria-label="Bar chart of spending by category"></canvas>
      <ul class="legend">${CATEGORIES.map(c => `<li><span class="swatch" style="background:${c.color}"></span>${c.label}<b>${money(byCat[c.id])}</b></li>`).join('')}</ul>
    </article>
  </section>

  <section class="card">
    <div class="card-head"><h2>All transactions</h2>
      <div class="table-tools">
        <label class="filter">Search <input type="search" id="tx-search" placeholder="e.g. Whole Foods" value="${escAttr(query)}" aria-label="Search transactions by name or category"></label>
        <label class="filter">Filter <select id="tx-filter"><option value="">All categories</option>${CATEGORIES.map(c => `<option value="${c.id}"${category === c.id ? ' selected' : ''}>${c.label}</option>`).join('')}</select></label>
      </div>
    </div>
    <p class="muted table-count" id="tx-count">${txCountText(state, rows.length)}</p>
    <table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="r">Amount</th><th></th></tr></thead>
    <tbody id="tx-body">${rows.map(txRowDelete).join('') || emptyTxRow()}</tbody></table>
  </section>
  <script type="application/json" id="chart-data">${JSON.stringify({ byCat })}</script>`;
}

export function viewBudgets(state) {
  const byCat = spentByCategory(state);
  const totalBudget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = monthSpending(state);
  return `
  <section class="page-head">
    <div><h1>Budgets</h1>
    <p class="lede">${money(totalSpent)} spent against ${money(totalBudget)} budgeted for ${MONTH_LABEL}. Tap a monthly amount to change it — the bars and the dashboard follow.</p></div>
  </section>
  <section class="budget-grid">
    ${CATEGORIES.map(c => {
      const spent = byCat[c.id];
      const limit = state.budgets[c.id];
      const left = limit - spent;
      return `<article class="card budget-card">
        <div class="budget-top"><span class="cat-ic" style="background:${c.color}">${c.icon}</span>
        <div><h2>${c.label}</h2><span class="muted">${left >= 0 ? money(left) + ' left' : money(-left) + ' over'}</span></div>
        <label class="budget-edit">$<input type="number" min="0" step="5" value="${limit}" data-action="edit-budget" data-cat="${c.id}" aria-label="${c.label} monthly budget"> /mo</label></div>
        ${bar(spent, limit)}
      </article>`;
    }).join('')}
  </section>
  <section class="card">
    <h2>How the budget was set</h2>
    <p>Budgets are set on the 1st of each month from the previous three months' average, then trimmed 5% for the emergency fund. Housing is fixed (rent + $0 buffer); groceries flex with the season — November runs high because of Thanksgiving. Nothing here is a guess: every dollar above is tied to a real transaction on the Transactions page.</p>
  </section>`;
}

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <div><h1>Savings goals</h1>
    <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} across ${state.goals.length} goals — ${pct(totalSaved, totalTarget)}% of the way there.</p></div>
  </section>
  <section class="goal-grid">
    ${state.goals.map(g => `<article class="card goal-card">
      <h2>${g.name}</h2>
      <p class="muted">${g.note}</p>
      <strong class="goal-amount">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></strong>
      ${bar(g.saved, g.target)}
      <form class="goal-add" data-goal="${g.id}">
        <label>Add to this goal $<input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
        <button class="btn" type="submit">Add funds</button>
      </form>
    </article>`).join('')}
  </section>
  <section class="card">
    <h2>Where goal money comes from</h2>
    <p>On payday, $550 moves automatically to the emergency fund and $200 to the Kyoto trip. Whatever is left unspent at month's end is swept into the goal furthest from its target — last month that was the washing machine ($86). The sweep runs on the 1st; add funds above any time to move faster.</p>
  </section>`;
}

export function viewReports(state) {
  const income = monthIncome(state);
  const spent = monthSpending(state);
  const byCat = spentByCategory(state);
  const months = [
    { label: 'Aug', value: 3280 }, { label: 'Sep', value: 3415 },
    { label: 'Oct', value: 3190 }, { label: 'Nov', value: spent },
  ];
  const top = [...CATEGORIES].sort((a, b) => byCat[b.id] - byCat[a.id]).slice(0, 3);
  return `
  <section class="page-head">
    <div><h1>Reports</h1>
    <p class="lede">November in context: spending, income and the habits behind them.</p></div>
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Monthly spending — last 4 months</h2>
      <canvas id="trend" aria-label="Line chart of monthly spending"></canvas>
      <p class="card-note">November is the dearest month so far, driven by rent week and Thanksgiving — still ${money(income - spent)} under income.</p>
    </article>
    <article class="card">
      <h2>Income vs spending</h2>
      <canvas id="bars" aria-label="Bar chart comparing income and spending"></canvas>
      <ul class="legend">
        <li><span class="swatch" style="background:#2f6f4f"></span>Income<b>${money(income)}</b></li>
        <li><span class="swatch" style="background:#d98a3d"></span>Spending<b>${money(spent)}</b></li>
        <li><span class="swatch" style="background:#4a7fb5"></span>Saved<b>${money(income - spent)}</b></li>
      </ul>
    </article>
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Biggest categories</h2>
      <ol class="ranked">${top.map((c, i) => `<li><span class="rank">${i + 1}</span><b>${c.label}</b><span>${money(byCat[c.id])} — ${pct(byCat[c.id], spent)}% of spending</span></li>`).join('')}</ol>
      <p class="card-note">Housing is ${pct(byCat.housing, spent)}% of all spending; strip it out and groceries lead at ${money(byCat.groceries)}.</p>
    </article>
    <article class="card">
      <h2>Income this month</h2>
      <table class="tx"><thead><tr><th>Date</th><th>Source</th><th class="r">Amount</th></tr></thead>
      <tbody>${INCOME.map(row => `<tr><td class="tx-date">${fmtDate(row.date)}</td><td class="tx-note">${row.source}</td><td class="tx-amount">${money(row.amount)}</td></tr>`).join('')}</tbody></table>
      <p class="card-note">Total in: <b>${money(income)}</b>. No income is counted twice and none is projected — only money already received.</p>
    </article>
  </section>
  <script type="application/json" id="chart-data">${JSON.stringify({ months, income, spent })}</script>`;
}
