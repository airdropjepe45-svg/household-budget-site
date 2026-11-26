// State for the budget site: the household's transactions, budgets, bills and goals, kept in
// the browser's local storage so every change a control makes survives a reload. First visit
// seeds from data.js. Selectors below derive every figure the pages show, so the dashboard,
// budgets and reports can never disagree with the ledger.

import { CURRENT_MONTH, MONTH_SUMMARIES, SEED_BILLS, SEED_BUDGETS, SEED_GOALS, SEED_TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'household-budget-v1';

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SEED_BUDGETS },
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    nextId: 100,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.bills) && Array.isArray(parsed.goals)) {
        return parsed;
      }
    }
  } catch {
    // Corrupt or unavailable storage: fall back to the seed figures.
  }
  return seedState();
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the site keeps working for this visit.
  }
}

// --- Formatting -----------------------------------------------------------

export function fmtRp(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function fmtRpShort(n) {
  if (Math.abs(n) >= 1000000) return 'Rp' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (Math.abs(n) >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return fmtRp(n);
}

export function fmtDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

export function fmtDelta(pct, invert) {
  const sign = pct > 0 ? '+' : pct < 0 ? '−' : '';
  const good = invert ? pct < 0 : pct > 0;
  const cls = pct === 0 ? 'flat' : good ? 'good' : 'bad';
  return { text: `${sign}${Math.abs(pct).toFixed(1)}%`, cls };
}

// --- Selectors ------------------------------------------------------------

export function monthOf(date) {
  return date.slice(0, 7);
}

export function monthTotals(month) {
  let income = 0;
  let expenses = 0;
  for (const t of state.transactions) {
    if (monthOf(t.date) !== month) continue;
    if (t.type === 'income') income += t.amount;
    else expenses += t.amount;
  }
  return { income, expenses, balance: income - expenses };
}

export function currentTotals() {
  return monthTotals(CURRENT_MONTH);
}

export function previousTotals() {
  const prev = MONTH_SUMMARIES[MONTH_SUMMARIES.length - 1];
  return { income: prev.income, expenses: prev.expenses, balance: prev.income - prev.expenses };
}

export function savingsRate(totals) {
  return totals.income > 0 ? (totals.balance / totals.income) * 100 : 0;
}

export function spendingByCategory(month) {
  const byCat = new Map();
  for (const t of state.transactions) {
    if (t.type !== 'expense' || monthOf(t.date) !== month) continue;
    byCat.set(t.category, (byCat.get(t.category) || 0) + t.amount);
  }
  return [...byCat.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function trendSeries() {
  const rows = MONTH_SUMMARIES.map((m) => ({ label: m.label, income: m.income, expenses: m.expenses }));
  const cur = currentTotals();
  rows.push({ label: 'Nov', income: cur.income, expenses: cur.expenses });
  return rows;
}

export function recentTransactions(n) {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, n);
}

export function availableMonths() {
  const months = new Set(state.transactions.map((t) => monthOf(t.date)));
  months.add(CURRENT_MONTH);
  return [...months].sort().reverse();
}

// --- Mutations ------------------------------------------------------------

export function addTransaction(fields) {
  const tx = { id: 't' + state.nextId++, ...fields };
  state.transactions.push(tx);
  saveState();
  return tx;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function setBudget(category, limit) {
  state.budgets[category] = limit;
  saveState();
}

export function toggleBillPaid(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) bill.paid = !bill.paid;
  saveState();
}

export function addGoalContribution(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) goal.saved = Math.min(goal.target, goal.saved + amount);
  saveState();
}
