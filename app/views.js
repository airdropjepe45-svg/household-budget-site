// Page HTML for every section of the budget site. Each function returns the markup for one
// hash route, built from the store's selectors so every figure agrees with the ledger.
// Controls carry data-action attributes; main.js wires them up with one delegated listener.

import { CATEGORIES, CURRENT_MONTH, MONTH_SUMMARIES, TODAY } from './data.js';
import { categoryDonut, trendBars } from './charts.js';
import {
  availableMonths,
  currentTotals,
  fmtDate,
  fmtDelta,
  fmtRp,
  monthOf,
  previousTotals,
  recentTransactions,
  savingsRate,
  spendingByCategory,
  state,
  trendSeries,
} from './store.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function deltaChip(current, previous, invert) {
  if (!previous) return '<span class="chip flat">—</span>';
  const d = fmtDelta(((current - previous) / previous) * 100, invert);
  return `<span class="chip ${d.cls}">${d.text} vs Oct</span>`;
}

function txRow(t, withDelete) {
  const sign = t.type === 'income' ? '+' : '−';
  return `<tr>
    <td class="tx-date">${esc(fmtDate(t.date))}</td>
    <td>${esc(t.description)}</td>
    <td><span class="cat-tag">${esc(t.category)}</span></td>
    <td class="num ${t.type}">${sign}${esc(fmtRp(t.amount))}</td>
    ${withDelete ? `<td><button class="btn-small danger" data-action="delete-tx" data-id="${esc(t.id)}" title="Delete this transaction">Delete</button></td>` : ''}
  </tr>`;
}

export function dashboard() {
  const cur = currentTotals();
  const prev = previousTotals();
  const rate = savingsRate(cur);
  const prevRate = savingsRate(prev);
  const rateDelta = fmtDelta(rate - prevRate, false);
  const recent = recentTransactions(6).map((t) => txRow(t, false)).join('');
  return `<section class="page-head">
    <h1>November 2026 at a glance</h1>
    <p class="lede">One household, one month of money — as of ${esc(fmtDate(TODAY))}. Every figure below comes from the ledger on the Transactions page.</p>
  </section>
  <section class="kpis">
    <article class="kpi"><h2>Income</h2><p class="kpi-value income">${esc(fmtRp(cur.income))}</p>${deltaChip(cur.income, prev.income, false)}<p class="kpi-note">Salary + freelance work</p></article>
    <article class="kpi"><h2>Expenses</h2><p class="kpi-value expense">${esc(fmtRp(cur.expenses))}</p>${deltaChip(cur.expenses, prev.expenses, true)}<p class="kpi-note">Across 10 categories</p></article>
    <article class="kpi"><h2>Balance</h2><p class="kpi-value">${esc(fmtRp(cur.balance))}</p>${deltaChip(cur.balance, prev.balance, false)}<p class="kpi-note">Left after all spending</p></article>
    <article class="kpi"><h2>Savings rate</h2><p class="kpi-value">${rate.toFixed(1)}%</p><span class="chip ${rateDelta.cls}">${rateDelta.text} pts vs Oct</span><p class="kpi-note">Share of income kept</p></article>
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Where the money went</h2>
      ${categoryDonut(spendingByCategory(CURRENT_MONTH))}
    </article>
    <article class="card">
      <h2>Income vs expenses — last 6 months</h2>
      ${trendBars(trendSeries())}
    </article>
  </section>
  <section class="card">
    <h2>Recent transactions</h2>
    <div class="table-wrap"><table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>${recent}</tbody></table></div>
    <p class="card-foot"><a href="#/transactions">See the full ledger →</a></p>
  </section>`;
}

export function transactions(filters) {
  const months = availableMonths();
  const cats = CATEGORIES.map((c) => c.name);
  const rows = state.transactions
    .filter((t) => !filters.category || t.category === filters.category)
    .filter((t) => !filters.month || monthOf(t.date) === filters.month)
    .filter((t) => !filters.search || t.description.toLowerCase().includes(filters.search.toLowerCase()))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const shownIncome = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const shownExpenses = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const monthOptions = ['<option value="">All months</option>', ...months.map((m) => `<option value="${m}"${filters.month === m ? ' selected' : ''}>${m}</option>`)].join('');
  const catOptions = ['<option value="">All categories</option>', ...cats.map((c) => `<option value="${esc(c)}"${filters.category === c ? ' selected' : ''}>${esc(c)}</option>`)].join('');
  const catChoices = cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  return `<section class="page-head">
    <h1>Transactions</h1>
    <p class="lede">The full ledger. Add what you spent or earned, filter it, and the dashboard follows.</p>
  </section>
  <section class="card">
    <h2>Add a transaction</h2>
    <form class="tx-form" data-form="add-tx">
      <label>Date <input type="date" name="date" value="${TODAY}" required></label>
      <label class="grow">Description <input type="text" name="description" placeholder="e.g. Groceries — Indomaret" required></label>
      <label>Category <select name="category">${catChoices}</select></label>
      <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Amount (Rp) <input type="number" name="amount" min="1" step="1" placeholder="150000" required></label>
      <button class="btn" type="submit">Add transaction</button>
    </form>
  </section>
  <section class="card">
    <div class="filters">
      <label>Month <select data-filter="month">${monthOptions}</select></label>
      <label>Category <select data-filter="category">${catOptions}</select></label>
      <label class="grow">Search <input type="search" data-filter="search" value="${esc(filters.search)}" placeholder="Search descriptions…"></label>
    </div>
    <p class="ledger-summary">${rows.length} shown · income <strong class="income">${esc(fmtRp(shownIncome))}</strong> · expenses <strong class="expense">${esc(fmtRp(shownExpenses))}</strong></p>
    <div class="table-wrap"><table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>${rows.length ? rows.map((t) => txRow(t, true)).join('') : '<tr><td colspan="5" class="empty">No transactions match these filters.</td></tr>'}</tbody></table></div>
  </section>`;
}

export function budgets() {
  const spent = new Map(spendingByCategory(CURRENT_MONTH).map((r) => [r.category, r.amount]));
  const cards = Object.entries(state.budgets)
    .map(([category, limit]) => {
      const used = spent.get(category) || 0;
      const pct = limit > 0 ? (used / limit) * 100 : 0;
      const over = used > limit;
      const near = !over && pct >= 85;
      const status = over
        ? `<p class="budget-status over">Over budget by ${esc(fmtRp(used - limit))}</p>`
        : near
          ? `<p class="budget-status near">Close to the limit — ${esc(fmtRp(limit - used))} left</p>`
          : `<p class="budget-status ok">${esc(fmtRp(limit - used))} left this month</p>`;
      return `<article class="card budget-card${over ? ' is-over' : ''}">
        <div class="budget-top"><h2>${esc(category)}</h2><p class="budget-figures"><strong>${esc(fmtRp(used))}</strong> of ${esc(fmtRp(limit))}</p></div>
        <div class="progress"><div class="progress-fill${over ? ' over' : near ? ' near' : ''}" style="width:${Math.min(100, pct).toFixed(0)}%"></div></div>
        ${status}
        <label class="budget-edit">Monthly limit (Rp)
          <input type="number" min="0" step="10000" value="${limit}" data-budget="${esc(category)}">
        </label>
      </article>`;
    })
    .join('');
  return `<section class="page-head">
    <h1>Budgets — November 2026</h1>
    <p class="lede">A monthly limit for each category, measured against what the ledger says you spent. Edit a limit and the bar follows at once.</p>
  </section>
  <section class="grid-budgets">${cards}</section>`;
}

export function bills() {
  const rows = [...state.bills]
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .map((b) => {
      const status = b.paid ? 'paid' : b.due < TODAY ? 'overdue' : 'upcoming';
      const label = b.paid ? 'Paid' : b.due < TODAY ? 'Overdue' : 'Upcoming';
      return `<tr class="bill-${status}">
        <td>${esc(b.name)}</td>
        <td>${esc(fmtDate(b.due))}</td>
        <td class="num">${esc(fmtRp(b.amount))}</td>
        <td><span class="bill-badge ${status}">${label}</span></td>
        <td><button class="btn-small" data-action="toggle-bill" data-id="${esc(b.id)}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`;
    })
    .join('');
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  return `<section class="page-head">
    <h1>Bills — November 2026</h1>
    <p class="lede">Recurring bills and when they fall due. ${unpaid.length} still to pay, totalling ${esc(fmtRp(unpaidTotal))}.</p>
  </section>
  <section class="card">
    <div class="table-wrap"><table class="tx-table"><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  </section>`;
}

export function goals() {
  const cards = state.goals
    .map((g) => {
      const pct = Math.min(100, (g.saved / g.target) * 100);
      return `<article class="card goal-card">
        <div class="budget-top"><h2>${esc(g.name)}</h2><p class="budget-figures"><strong>${esc(fmtRp(g.saved))}</strong> of ${esc(fmtRp(g.target))}</p></div>
        <div class="progress"><div class="progress-fill" style="width:${pct.toFixed(0)}%"></div></div>
        <p class="budget-status ok">${pct.toFixed(0)}% there — ${esc(fmtRp(g.target - g.saved))} to go. ${esc(g.note)}</p>
        <form class="goal-form" data-form="contribute" data-id="${esc(g.id)}">
          <label>Add (Rp) <input type="number" name="amount" min="1" step="10000" placeholder="100000" required></label>
          <button class="btn" type="submit">Add contribution</button>
        </form>
      </article>`;
    })
    .join('');
  return `<section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">What the household is putting money aside for, and how far each goal has come.</p>
  </section>
  <section class="grid-budgets">${cards}</section>`;
}

export function reports() {
  const cur = currentTotals();
  const monthRows = [
    ...MONTH_SUMMARIES.map((m) => ({ label: `${m.label} 2026`, income: m.income, expenses: m.expenses })),
    { label: 'Nov 2026 (current)', income: cur.income, expenses: cur.expenses },
  ]
    .map((m) => {
      const net = m.income - m.expenses;
      const rate = m.income ? ((net / m.income) * 100).toFixed(1) : '0.0';
      return `<tr><td>${esc(m.label)}</td><td class="num income">${esc(fmtRp(m.income))}</td><td class="num expense">${esc(fmtRp(m.expenses))}</td><td class="num">${esc(fmtRp(net))}</td><td class="num">${rate}%</td></tr>`;
    })
    .join('');
  const catRows = spendingByCategory(CURRENT_MONTH)
    .map((r) => {
      const share = cur.expenses ? ((r.amount / cur.expenses) * 100).toFixed(1) : '0.0';
      const limit = state.budgets[r.category];
      const vs = limit ? `${((r.amount / limit) * 100).toFixed(0)}% of budget` : '—';
      return `<tr><td>${esc(r.category)}</td><td class="num">${esc(fmtRp(r.amount))}</td><td class="num">${share}%</td><td class="num">${vs}</td></tr>`;
    })
    .join('');
  return `<section class="page-head">
    <h1>Reports</h1>
    <p class="lede">Six months of income against expenses, and where November's money went, category by category.</p>
  </section>
  <section class="card">
    <h2>Monthly summary</h2>
    <div class="table-wrap"><table class="tx-table"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Expenses</th><th class="num">Net</th><th class="num">Savings rate</th></tr></thead><tbody>${monthRows}</tbody></table></div>
  </section>
  <section class="card">
    <h2>November 2026 by category</h2>
    <div class="table-wrap"><table class="tx-table"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Against budget</th></tr></thead><tbody>${catRows}</tbody></table></div>
  </section>`;
}

export function notFound() {
  return `<section class="page-head"><h1>Page not found</h1><p class="lede">There is no page at this address. <a href="#/">Back to the dashboard</a>.</p></section>`;
}
