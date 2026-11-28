// HomeLedger data: the household's November 2026 books, kept in localStorage.
// All figures are the household's own records; nothing is fetched from a network.
export const MONTH = '2026-11';
export const MONTH_LABEL = 'November 2026';

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f4f', icon: '⌂' },
  { id: 'groceries', label: 'Groceries', color: '#4a9e6d', icon: '◍' },
  { id: 'dining', label: 'Dining out', color: '#d98a3d', icon: '✦' },
  { id: 'transport', label: 'Transport', color: '#4a7fb5', icon: '➤' },
  { id: 'utilities', label: 'Utilities', color: '#8a6fc0', icon: '⚡' },
  { id: 'entertainment', label: 'Entertainment', color: '#c05a7e', icon: '♪' },
  { id: 'health', label: 'Health', color: '#3d9e9e', icon: '+' },
  { id: 'shopping', label: 'Shopping', color: '#b5763f', icon: '▣' },
];

export const BUDGETS = [
  { category: 'housing', monthly: 1850 },
  { category: 'groceries', monthly: 620 },
  { category: 'dining', monthly: 240 },
  { category: 'transport', monthly: 310 },
  { category: 'utilities', monthly: 285 },
  { category: 'entertainment', monthly: 150 },
  { category: 'health', monthly: 180 },
  { category: 'shopping', monthly: 220 },
];

export const INCOME = [
  { id: 'inc-1', date: '2026-11-01', source: 'Salary — Maya (product design)', amount: 3650 },
  { id: 'inc-2', date: '2026-11-01', source: 'Salary — Jordan (teacher)', amount: 2750 },
  { id: 'inc-3', date: '2026-11-14', source: 'Freelance illustration', amount: 420 },
  { id: 'inc-4', date: '2026-11-21', source: 'Refund — returned jacket', amount: 68 },
];

export const GOALS = [
  { id: 'goal-1', name: 'Emergency fund', target: 12000, saved: 8450, note: '6 months of essentials' },
  { id: 'goal-2', name: 'Kyoto trip — spring', target: 3200, saved: 1975, note: 'Flights + 7 nights' },
  { id: 'goal-3', name: 'New washing machine', target: 900, saved: 640, note: 'Current one is 11 years old' },
];

export const BILLS = [
  { id: 'bill-1', name: 'Rent', amount: 1850, due: '2026-11-01', paid: true },
  { id: 'bill-2', name: 'Electric — City Power', amount: 132, due: '2026-11-12', paid: true },
  { id: 'bill-3', name: 'Internet — Fiber 500', amount: 59, due: '2026-11-15', paid: true },
  { id: 'bill-4', name: 'Water', amount: 48, due: '2026-11-18', paid: true },
  { id: 'bill-5', name: 'Phone — both lines', amount: 86, due: '2026-11-22', paid: true },
  { id: 'bill-6', name: 'Car insurance', amount: 118, due: '2026-11-28', paid: false },
  { id: 'bill-7', name: 'Streaming bundle', amount: 24, due: '2026-11-29', paid: false },
];

const SEED_TX = [
  ['2026-11-01', 'Rent — November', 'housing', 1850],
  ['2026-11-01', 'Whole Foods Market', 'groceries', 86.40],
  ['2026-11-02', 'Metro monthly pass', 'transport', 98],
  ['2026-11-02', 'Blue Bottle Coffee', 'dining', 14.50],
  ['2026-11-03', "Trader Joe's", 'groceries', 74.20],
  ['2026-11-03', 'Cinema — two tickets', 'entertainment', 32],
  ['2026-11-04', 'Shell fuel', 'transport', 41.30],
  ['2026-11-05', 'Farmers market', 'groceries', 38.75],
  ['2026-11-06', 'Ramen House — dinner', 'dining', 46.80],
  ['2026-11-07', 'Pharmacy — prescriptions', 'health', 28.40],
  ['2026-11-08', "Trader Joe's", 'groceries', 92.15],
  ['2026-11-09', 'Electric — City Power', 'utilities', 132],
  ['2026-11-10', 'Bookshop — two novels', 'shopping', 34.99],
  ['2026-11-11', 'Sushi lunch', 'dining', 38.20],
  ['2026-11-12', 'Whole Foods Market', 'groceries', 103.60],
  ['2026-11-13', 'Gym membership', 'health', 45],
  ['2026-11-14', 'Uber — airport run', 'transport', 28.75],
  ['2026-11-15', 'Internet — Fiber 500', 'utilities', 59],
  ['2026-11-16', "Trader Joe's", 'groceries', 67.90],
  ['2026-11-17', 'Concert tickets — jazz night', 'entertainment', 58],
  ['2026-11-18', 'Water bill', 'utilities', 48],
  ['2026-11-19', 'Hardware store — shelf brackets', 'shopping', 42.60],
  ['2026-11-20', 'Pizza night', 'dining', 31.40],
  ['2026-11-21', 'Whole Foods Market', 'groceries', 118.25],
  ['2026-11-22', 'Phone — both lines', 'utilities', 86],
  ['2026-11-23', 'Dentist — cleaning', 'health', 85],
  ['2026-11-24', 'Shell fuel', 'transport', 38.90],
  ['2026-11-25', 'Farmers market', 'groceries', 44.10],
  ['2026-11-26', 'Thanksgiving groceries', 'groceries', 96.80],
  ['2026-11-27', 'Streaming bundle', 'utilities', 24],
  ['2026-11-27', 'Coffee with friends', 'dining', 18.75],
  ['2026-11-28', 'Winter coats — sale', 'shopping', 129.00],
];

const KEY = 'homeledger-v1';

function seed() {
  return {
    transactions: SEED_TX.map(([date, note, category, amount], i) => ({
      id: `tx-${String(i + 1).padStart(2, '0')}`,
      date, note, category, amount,
    })),
    budgets: Object.fromEntries(BUDGETS.map(b => [b.category, b.monthly])),
    goals: GOALS.map(g => ({ ...g })),
    bills: BILLS.map(b => ({ ...b })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch { /* corrupted storage: fall back to the seed books */ }
  const fresh = seed();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep it in memory */ }
}

export function resetState() {
  const fresh = seed();
  saveState(fresh);
  return fresh;
}

export function categoryOf(id) {
  return CATEGORIES.find(c => c.id === id) ?? { id, label: id, color: '#888', icon: '•' };
}

export function monthIncome(state) {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

export function monthSpending(state) {
  return state.transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

export function spentByCategory(state) {
  const totals = Object.fromEntries(CATEGORIES.map(c => [c.id, 0]));
  for (const tx of state.transactions) totals[tx.category] = (totals[tx.category] ?? 0) + tx.amount;
  return totals;
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function pct(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100);
}

export function fmtDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + d;
}
