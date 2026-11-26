// Router and wiring for the household budget site. Pages live on hash routes so the site works
// from plain files with no server and no network:
//
//   #/              dashboard
//   #/transactions  the ledger, with add / delete / filter / search
//   #/budgets       monthly limits per category
//   #/bills         recurring bills, mark paid
//   #/goals         savings goals, add contributions
//   #/reports       monthly and category tables
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { addGoalContribution, addTransaction, deleteTransaction, setBudget, toggleBillPaid } from './store.js';
import { bills, budgets, dashboard, goals, notFound, reports, transactions } from './views.js';

const app = document.getElementById('app');
const filters = { month: '', category: '', search: '' };

const PAGES = {
  '/': { title: 'Dashboard', render: () => dashboard() },
  '/transactions': { title: 'Transactions', render: () => transactions(filters) },
  '/budgets': { title: 'Budgets', render: () => budgets() },
  '/bills': { title: 'Bills', render: () => bills() },
  '/goals': { title: 'Savings goals', render: () => goals() },
  '/reports': { title: 'Reports', render: () => reports() },
};

function currentPath() {
  const hash = location.hash.replace(/^#/, '');
  return hash === '' ? '/' : hash;
}

function render() {
  window.__shotReady = false;
  const path = currentPath();
  const page = PAGES[path];
  document.title = `${page ? page.title : 'Not found'} | Household Budget`;
  app.innerHTML = page ? page.render() : notFound();
  for (const link of document.querySelectorAll('.nav a')) {
    link.classList.toggle('active', link.getAttribute('href') === '#' + path);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// One delegated listener handles every control on every page.
app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'delete-tx') deleteTransaction(id);
  else if (action === 'toggle-bill') toggleBillPaid(id);
  else return;
  render();
});

app.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-form]');
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  if (form.dataset.form === 'add-tx') {
    addTransaction({
      date: String(data.get('date')),
      description: String(data.get('description')).trim(),
      category: String(data.get('category')),
      type: String(data.get('type')),
      amount: Math.max(0, Math.round(Number(data.get('amount')) || 0)),
    });
  } else if (form.dataset.form === 'contribute') {
    addGoalContribution(form.dataset.id, Math.max(0, Math.round(Number(data.get('amount')) || 0)));
  } else {
    return;
  }
  render();
});

app.addEventListener('change', (event) => {
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    filters[filter.dataset.filter] = filter.value;
    render();
    return;
  }
  const budgetInput = event.target.closest('[data-budget]');
  if (budgetInput) {
    setBudget(budgetInput.dataset.budget, Math.max(0, Math.round(Number(budgetInput.value) || 0)));
    render();
  }
});

app.addEventListener('input', (event) => {
  const search = event.target.closest('[data-filter="search"]');
  if (!search) return;
  filters.search = search.value;
  const start = search.selectionStart;
  render();
  const again = app.querySelector('[data-filter="search"]');
  if (again) {
    again.focus();
    again.setSelectionRange(start, start);
  }
});

window.addEventListener('hashchange', render);
render();
