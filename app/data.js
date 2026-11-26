// Seed data for the household budget site: one household's money, in Indonesian Rupiah.
// The current month is November 2026 and "today" is fixed at 27 November 2026, so due-date
// highlighting and the screenshots stay coherent whenever the site is opened. Five earlier
// months are held as summaries for the trend chart and the reports table.

export const TODAY = '2026-11-27';
export const CURRENT_MONTH = '2026-11';

export const CATEGORIES = [
  { name: 'Groceries', color: '#2e7d4f' },
  { name: 'Housing', color: '#14655a' },
  { name: 'Transport', color: '#c77414' },
  { name: 'Utilities', color: '#3d6e9e' },
  { name: 'Dining', color: '#b0483e' },
  { name: 'Health', color: '#7a5ea8' },
  { name: 'Education', color: '#4d7c0f' },
  { name: 'Entertainment', color: '#a03d72' },
  { name: 'Shopping', color: '#8a6d1f' },
  { name: 'Savings', color: '#0f766e' },
  { name: 'Income', color: '#1d7a3a' },
];

export function categoryColor(name) {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#666666';
}

// Monthly summaries for the five closed months before November 2026.
export const MONTH_SUMMARIES = [
  { month: '2026-06', label: 'Jun', income: 8200000, expenses: 7650000 },
  { month: '2026-07', label: 'Jul', income: 8200000, expenses: 7480000 },
  { month: '2026-08', label: 'Aug', income: 8450000, expenses: 7710000 },
  { month: '2026-09', label: 'Sep', income: 8450000, expenses: 7590000 },
  { month: '2026-10', label: 'Oct', income: 8500000, expenses: 7600000 },
];

// November 2026 in full, plus a few late-October rows so the month filter has something to show.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-10-01', description: 'Monthly salary — PT Nusantara Karya', category: 'Income', type: 'income', amount: 7500000 },
  { id: 't02', date: '2026-10-02', description: 'House rent', category: 'Housing', type: 'expense', amount: 1500000 },
  { id: 't03', date: '2026-10-05', description: 'Groceries — Indomaret', category: 'Groceries', type: 'expense', amount: 480000 },
  { id: 't04', date: '2026-10-06', description: 'Electricity token (PLN)', category: 'Utilities', type: 'expense', amount: 310000 },
  { id: 't05', date: '2026-11-01', description: 'Monthly salary — PT Nusantara Karya', category: 'Income', type: 'income', amount: 7500000 },
  { id: 't06', date: '2026-11-02', description: 'House rent', category: 'Housing', type: 'expense', amount: 1500000 },
  { id: 't07', date: '2026-11-03', description: 'Groceries — Indomaret', category: 'Groceries', type: 'expense', amount: 535000 },
  { id: 't08', date: '2026-11-04', description: 'Fuel — Pertalite', category: 'Transport', type: 'expense', amount: 150000 },
  { id: 't09', date: '2026-11-05', description: 'Electricity token (PLN)', category: 'Utilities', type: 'expense', amount: 300000 },
  { id: 't10', date: '2026-11-05', description: 'Lunch — warteg near office', category: 'Dining', type: 'expense', amount: 45000 },
  { id: 't11', date: '2026-11-06', description: 'Water bill (PDAM)', category: 'Utilities', type: 'expense', amount: 95000 },
  { id: 't12', date: '2026-11-07', description: 'School tuition (SPP)', category: 'Education', type: 'expense', amount: 450000 },
  { id: 't13', date: '2026-11-08', description: 'Internet — IndiHome', category: 'Utilities', type: 'expense', amount: 320000 },
  { id: 't14', date: '2026-11-09', description: 'Transjakarta card top-up', category: 'Transport', type: 'expense', amount: 100000 },
  { id: 't15', date: '2026-11-10', description: 'Groceries — traditional market', category: 'Groceries', type: 'expense', amount: 460000 },
  { id: 't16', date: '2026-11-11', description: 'Pharmacy — vitamins and medicine', category: 'Health', type: 'expense', amount: 125000 },
  { id: 't17', date: '2026-11-12', description: 'Fuel — Pertalite', category: 'Transport', type: 'expense', amount: 150000 },
  { id: 't18', date: '2026-11-13', description: 'Streaming subscription', category: 'Entertainment', type: 'expense', amount: 65000 },
  { id: 't19', date: '2026-11-14', description: 'Freelance design work', category: 'Income', type: 'income', amount: 1000000 },
  { id: 't20', date: '2026-11-15', description: 'Family dinner — sate house', category: 'Dining', type: 'expense', amount: 185000 },
  { id: 't21', date: '2026-11-16', description: 'Running shoes', category: 'Shopping', type: 'expense', amount: 249000 },
  { id: 't22', date: '2026-11-17', description: 'Groceries — Superindo', category: 'Groceries', type: 'expense', amount: 590000 },
  { id: 't23', date: '2026-11-18', description: 'Coffee with colleagues', category: 'Dining', type: 'expense', amount: 38000 },
  { id: 't24', date: '2026-11-19', description: 'School books and stationery', category: 'Education', type: 'expense', amount: 130000 },
  { id: 't25', date: '2026-11-20', description: 'Fuel — Pertalite', category: 'Transport', type: 'expense', amount: 150000 },
  { id: 't26', date: '2026-11-21', description: 'Dentist — cleaning and check-up', category: 'Health', type: 'expense', amount: 250000 },
  { id: 't27', date: '2026-11-22', description: 'Movie tickets — family of three', category: 'Entertainment', type: 'expense', amount: 120000 },
  { id: 't28', date: '2026-11-23', description: 'Household supplies — cleaning and kitchen', category: 'Shopping', type: 'expense', amount: 215000 },
  { id: 't29', date: '2026-11-24', description: 'Groceries — Indomaret', category: 'Groceries', type: 'expense', amount: 450000 },
  { id: 't30', date: '2026-11-25', description: 'Transfer to emergency fund', category: 'Savings', type: 'expense', amount: 750000 },
];

// Monthly spending limit per expense category, in Rupiah.
export const SEED_BUDGETS = {
  Groceries: 2200000,
  Housing: 1600000,
  Transport: 600000,
  Utilities: 800000,
  Dining: 300000,
  Health: 400000,
  Education: 650000,
  Entertainment: 200000,
  Shopping: 450000,
  Savings: 750000,
};

// Recurring bills for November 2026. paid=false with a due date before TODAY reads as overdue.
export const SEED_BILLS = [
  { id: 'b1', name: 'House rent', due: '2026-11-02', amount: 1500000, paid: true },
  { id: 'b2', name: 'Electricity (PLN)', due: '2026-11-05', amount: 300000, paid: true },
  { id: 'b3', name: 'Water (PDAM)', due: '2026-11-06', amount: 95000, paid: true },
  { id: 'b4', name: 'Internet — IndiHome', due: '2026-11-08', amount: 320000, paid: true },
  { id: 'b5', name: 'Health insurance (BPJS)', due: '2026-11-10', amount: 150000, paid: false },
  { id: 'b6', name: 'Mobile phone plan', due: '2026-11-28', amount: 75000, paid: false },
];

// Savings goals: target and amount saved so far, in Rupiah.
export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 15000000, saved: 6250000, note: 'Six months of essentials, kept in a separate account.' },
  { id: 'g2', name: 'New laptop for work', target: 7000000, saved: 2400000, note: 'Replacing the 2019 machine before it gives up.' },
  { id: 'g3', name: 'Family holiday — Bali', target: 10000000, saved: 3100000, note: 'Flights and four nights, planned for June 2027.' },
];
