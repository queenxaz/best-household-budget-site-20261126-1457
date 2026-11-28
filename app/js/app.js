// RumahBudget — app entry: hash router and event wiring.
// One job: show the right page and make every control on it work.
import { state } from './state.js';
import {
  renderDashboard, renderTransactions, renderBudgets,
  renderBills, renderGoals, renderReports, drawReportCharts,
} from './pages.js';

const page = document.getElementById('page');
const ROUTES = {
  dashboard: { render: renderDashboard, title: 'Dashboard' },
  transactions: { render: renderTransactions, title: 'Transactions' },
  budgets: { render: renderBudgets, title: 'Budgets' },
  bills: { render: renderBills, title: 'Bills & Due Dates' },
  goals: { render: renderGoals, title: 'Savings Goals' },
  reports: { render: renderReports, title: 'Reports' },
};

let txFilter = { category: 'all', month: 'all' };

function routeFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const name = hash.split('/')[0] || 'dashboard';
  return ROUTES[name] ? name : 'dashboard';
}

function render() {
  const name = routeFromHash();
  const route = ROUTES[name];
  page.innerHTML = name === 'transactions' ? route.render(txFilter) : route.render();
  document.title = `RumahBudget — ${route.title}`;
  for (const link of document.querySelectorAll('.mainnav a')) {
    link.classList.toggle('active', link.dataset.route === name);
  }
  wirePage(name);
  if (name === 'reports') drawReportCharts();
  window.scrollTo(0, 0);
}

function wirePage(name) {
  if (name === 'transactions') {
    const form = document.getElementById('add-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get('amount'));
      if (!amount || amount <= 0) return;
      state.transactions.push({
        id: 't' + Date.now(),
        date: String(data.get('date') || '2026-11-26'),
        description: String(data.get('description') || 'New expense').trim(),
        category: String(data.get('category')),
        amount,
      });
      state.save();
      document.getElementById('add-note').textContent = 'Added — totals updated.';
      form.reset();
      form.querySelector('input[name="date"]').value = '2026-11-26';
      render();
    });
    document.getElementById('filter-category').addEventListener('change', (event) => {
      txFilter.category = event.target.value;
      render();
    });
    document.getElementById('filter-month').addEventListener('change', (event) => {
      txFilter.month = event.target.value;
      render();
    });
    page.querySelectorAll('[data-delete]').forEach((button) => {
      button.addEventListener('click', () => {
        state.transactions = state.transactions.filter((row) => row.id !== button.dataset.delete);
        state.save();
        render();
      });
    });
  }
  if (name === 'bills') {
    page.querySelectorAll('[data-pay]').forEach((button) => {
      button.addEventListener('click', () => {
        const bill = state.bills.find((row) => row.id === button.dataset.pay);
        if (bill) { bill.paid = true; state.save(); }
        render();
      });
    });
  }
  if (name === 'goals') {
    page.querySelectorAll('[data-goal]').forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const goal = state.goals.find((row) => row.id === form.dataset.goal);
        const amount = Number(new FormData(form).get('amount'));
        if (goal && amount > 0) { goal.saved += amount; state.save(); }
        render();
      });
    });
    const goalForm = document.getElementById('goal-form');
    goalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(goalForm);
      state.goals.push({
        id: 'g' + Date.now(),
        name: String(data.get('name')).trim(),
        target: Number(data.get('target')),
        saved: Number(data.get('saved')) || 0,
        note: 'A new goal, added by the household.',
      });
      state.save();
      render();
    });
  }
}

window.addEventListener('hashchange', render);
render();
