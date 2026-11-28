// RumahBudget — state: loads the seed data, keeps edits, and computes totals.
// One job: the household's money state. Persistence is best-effort: if storage
// is unavailable (private mode, hosting CSP), the site keeps working in memory.

import { INCOME, BUDGETS, TRANSACTIONS, BILLS, GOALS, CATEGORIES, PREVIOUS_MONTH } from './data.js';

const STORAGE_KEY = 'rumahbudget-v1';

export function formatRp(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('en-US').replace(/,/g, '.');
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: id, color: '#5f6f66' };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

function saveStored(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Storage unavailable: the site still works in memory for this visit.
  }
}

export const state = (() => {
  const stored = loadStored();
  const base = stored || {
    transactions: clone(TRANSACTIONS),
    bills: clone(BILLS),
    goals: clone(GOALS),
    budgets: clone(BUDGETS),
    income: clone(INCOME),
  };
  return {
    transactions: base.transactions,
    bills: base.bills,
    goals: base.goals,
    budgets: base.budgets,
    income: base.income,
    save() { saveStored(this); },
    reset() {
      this.transactions = clone(TRANSACTIONS);
      this.bills = clone(BILLS);
      this.goals = clone(GOALS);
      this.budgets = clone(BUDGETS);
      this.income = clone(INCOME);
      this.save();
    },
  };
})();

export function totalIncome() {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function totalSpent(transactions = state.transactions) {
  return transactions.reduce((sum, row) => sum + row.amount, 0);
}

export function spentByCategory(transactions = state.transactions) {
  const out = {};
  for (const category of CATEGORIES) out[category.id] = 0;
  for (const row of transactions) {
    if (out[row.category] === undefined) out[row.category] = 0;
    out[row.category] += row.amount;
  }
  return out;
}

export function savingsRate() {
  const income = totalIncome();
  if (income <= 0) return 0;
  return Math.max(0, (income - totalSpent()) / income);
}

export function budgetStatus() {
  const spent = spentByCategory();
  return state.budgets.map((budget) => {
    const used = spent[budget.category] || 0;
    return {
      ...budget,
      name: categoryById(budget.category).name,
      color: categoryById(budget.category).color,
      used,
      remaining: budget.limit - used,
      pct: budget.limit > 0 ? used / budget.limit : 0,
      over: used > budget.limit,
    };
  });
}

export function upcomingBills() {
  return [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1));
}

export function previousMonth() {
  return PREVIOUS_MONTH;
}
