// RumahBudget — page renderers. One job: turn state into HTML for each hash route.
import {
  state, formatRp, categoryById, totalIncome, totalSpent, spentByCategory,
  savingsRate, budgetStatus, upcomingBills, previousMonth,
} from './state.js';
import { CATEGORIES, MONTH, GOALS } from './data.js';
import { drawBarChart, drawDonut } from './charts.js';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function statCard(label, value, sub, valueClass = '') {
  return `<div class="card"><div class="stat-label">${label}</div><div class="stat-value ${valueClass}">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function categoryBars(spent) {
  return CATEGORIES.map((cat) => {
    const value = spent[cat.id] || 0;
    const max = Math.max(...Object.values(spent), 1);
    const pct = Math.round((value / max) * 100);
    return `<div class="bar-row"><span>${esc(cat.name)}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${cat.color}"></div></div>
      <span class="bar-amount">${formatRp(value)}</span></div>`;
  }).join('');
}

export function renderDashboard() {
  const income = totalIncome();
  const spent = totalSpent();
  const left = income - spent;
  const rate = Math.round(savingsRate() * 100);
  const byCat = spentByCategory();
  const top = [...CATEGORIES].sort((a, b) => (byCat[b.id] || 0) - (byCat[a.id] || 0)).slice(0, 3);
  const unpaid = state.bills.filter((b) => !b.paid);
  const dueSoon = unpaid.reduce((sum, b) => sum + b.amount, 0);
  const over = budgetStatus().filter((b) => b.over);
  return `
  <h1>Good evening, Keluarga Prasetyo</h1>
  <p class="lede">Here is where the household stands in ${MONTH}. Income covers spending with ${formatRp(left)} left to save or move to a goal.</p>
  <div class="cards">
    ${statCard('Monthly income', formatRp(income), 'Salary Rp 7.000.000 + side income Rp 1.500.000')}
    ${statCard('Spent so far', formatRp(spent), `${state.transactions.length} transactions recorded`, '')}
    ${statCard('Left to spend', formatRp(left), left >= 0 ? 'On track for the month' : 'Over income — review budgets', left >= 0 ? 'good' : 'warn')}
    ${statCard('Savings rate', rate + '%', 'Aim for 20% — ' + formatRp(Math.round(income * 0.2)) + ' a month')}
  </div>
  <div class="grid-2">
    <section class="card" aria-label="Spending by category">
      <h2>Spending by category</h2>
      ${categoryBars(byCat)}
      <p class="stat-sub">Biggest so far: <strong>${esc(top[0].name)}</strong> at ${formatRp(byCat[top[0].id])}, then ${esc(top[1].name)} and ${esc(top[2].name)}.</p>
      <p><a class="btn ghost small" href="#/budgets">See all budgets</a></p>
    </section>
    <section class="card" aria-label="This month at a glance">
      <h2>This month at a glance</h2>
      <p><strong>${unpaid.length} bills still unpaid</strong> — ${formatRp(dueSoon)} due before the month ends. The motorbike instalment (${formatRp(620000)}) is due 27 November.</p>
      <p>${over.length === 0 ? 'No category is over budget yet. Utilities is closest to its limit at 99% — one more top-up would tip it over.' : `<span class="pill pill-bad">${over.length} categor${over.length > 1 ? 'ies' : 'y'} over budget</span> — check Budgets.`}</p>
      <p>Emergency fund is at ${formatRp(6400000)} of ${formatRp(10000000)} — 64% of the way there.</p>
      <p><a class="btn small" href="#/bills">Review bills</a> <a class="btn ghost small" href="#/transactions">Add a transaction</a></p>
    </section>
  </div>
  <div class="tip"><strong>Tip for this week:</strong> groceries are at ${formatRp(byCat.groceries)} of a ${formatRp(2200000)} budget. One more market run of about ${formatRp(350000)} keeps the month inside the limit — cook at home twice more instead of eating out.</div>`;
}

export function renderTransactions(filter = {}) {
  const cat = filter.category || 'all';
  const month = filter.month || 'all';
  let rows = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (cat !== 'all') rows = rows.filter((r) => r.category === cat);
  if (month !== 'all') rows = rows.filter((r) => r.date.slice(0, 7) === month);
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  const options = CATEGORIES.map((c) => `<option value="${c.id}"${cat === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  const body = rows.length ? rows.map((r) => `<tr>
    <td>${esc(r.date.slice(8))} Nov</td>
    <td>${esc(r.description)}</td>
    <td><span class="pill" style="background:${categoryById(r.category).color}22;color:${categoryById(r.category).color}">${esc(categoryById(r.category).name)}</span></td>
    <td class="num">${formatRp(r.amount)}</td>
    <td><button class="btn ghost small" data-delete="${r.id}">Delete</button></td>
  </tr>`).join('') : `<tr><td colspan="5" class="empty">No transactions match these filters.</td></tr>`;
  return `
  <h1>Transactions</h1>
  <p class="lede">Every rupiah the household spent in ${MONTH}. Add a new one below — the dashboard totals update at once.</p>
  <section class="card" aria-label="Add a transaction">
    <h2>Add a transaction</h2>
    <form id="add-form" class="form-grid">
      <label>Date<input type="date" name="date" value="2026-11-26" required></label>
      <label>Description<input type="text" name="description" placeholder="e.g. Weekly market shop" required maxlength="80"></label>
      <label>Category<select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      <label>Amount (Rp)<input type="number" name="amount" min="1000" step="1000" placeholder="150000" required></label>
      <div class="form-actions"><button class="btn" type="submit">Add transaction</button><span class="stat-sub" id="add-note"></span></div>
    </form>
  </section>
  <div class="toolbar">
    <label>Category<br><select id="filter-category"><option value="all">All categories</option>${options}</select></label>
    <label>Month<br><select id="filter-month"><option value="all">All months</option><option value="2026-11"${month === '2026-11' ? ' selected' : ''}>November 2026</option><option value="2026-10"${month === '2026-10' ? ' selected' : ''}>October 2026</option></select></label>
    <span class="stat-sub">Showing <strong>${rows.length}</strong> of ${state.transactions.length} · total <strong>${formatRp(total)}</strong></span>
  </div>
  <section class="card" aria-label="Transaction list">
    <table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th><span class="hide-phone">Action</span></th></tr></thead>
    <tbody>${body}</tbody></table>
  </section>`;
}

export function renderBudgets() {
  const rows = budgetStatus();
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalUsed = rows.reduce((s, r) => s + r.used, 0);
  const over = rows.filter((r) => r.over);
  return `
  <h1>Budgets</h1>
  <p class="lede">A monthly limit for each category, set at the start of ${MONTH}. Total budget ${formatRp(totalLimit)} — spent ${formatRp(totalUsed)} so far (${Math.round((totalUsed / totalLimit) * 100)}%).</p>
  ${over.length ? `<div class="tip"><strong>Over budget:</strong> ${over.map((r) => `${esc(r.name)} by ${formatRp(r.used - r.limit)}`).join('; ')}. Move money from a category with room, or cut one outing this week.</div>` : ''}
  <div class="grid-2-equal">
  ${rows.map((r) => `<section class="card" aria-label="${esc(r.name)} budget">
    <div class="goal-head"><h2>${esc(r.name)}</h2><span class="pill ${r.over ? 'pill-bad' : r.pct >= 0.8 ? 'pill-due' : 'pill-ok'}">${r.over ? 'Over budget' : r.pct >= 0.8 ? 'Almost there' : 'On track'}</span></div>
    <p class="goal-amounts">${formatRp(r.used)} of ${formatRp(r.limit)} · ${formatRp(Math.max(0, r.remaining))} left</p>
    <div class="meter${r.over ? ' over' : ''}"><span style="width:${Math.min(100, Math.round(r.pct * 100))}%"></span></div>
    <p class="stat-sub">${Math.round(r.pct * 100)}% used · ${r.over ? 'over by ' + formatRp(r.used - r.limit) : 'set a lower limit next month if it keeps running out'}</p>
  </section>`).join('')}
  </div>`;
}

export function renderBills() {
  const bills = upcomingBills();
  const unpaid = bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return `
  <h1>Bills &amp; Due Dates</h1>
  <p class="lede">Everything the household owes in ${MONTH}, in due-date order. Mark a bill paid as soon as you pay it — the totals below update.</p>
  <div class="cards">
    ${statCard('Still to pay', formatRp(unpaidTotal), unpaid.length + ' bills unpaid')}
    ${statCard('Already paid', formatRp(paidTotal), bills.length - unpaid.length + ' bills paid')}
    ${statCard('Next due', unpaid.length ? esc(unpaid[0].name) : 'Nothing due', unpaid.length ? formatRp(unpaid[0].amount) + ' · due ' + unpaid[0].due : 'All bills settled')}
  </div>
  <section class="card" aria-label="Bill list">
    <table><thead><tr><th>Bill</th><th class="hide-phone">Note</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
    <tbody>${bills.map((b) => `<tr${b.paid ? ' class="paid"' : ''}>
      <td><strong>${esc(b.name)}</strong></td>
      <td class="hide-phone">${esc(b.note)}</td>
      <td>${esc(b.due)}</td>
      <td class="num">${formatRp(b.amount)}</td>
      <td>${b.paid ? '<span class="pill pill-ok">Paid</span>' : '<span class="pill pill-due">Unpaid</span>'}</td>
      <td>${b.paid ? '' : `<button class="btn small" data-pay="${b.id}">Mark paid</button>`}</td>
    </tr>`).join('')}</tbody></table>
  </section>
  <div class="tip"><strong>Due this week:</strong> motorbike instalment ${formatRp(620000)} on 27 Nov, internet ${formatRp(345000)} on 28 Nov, school fee ${formatRp(850000)} on 30 Nov — ${formatRp(1815000)} in total. Keep that amount aside now.</div>`;
}

export function renderGoals() {
  return `
  <h1>Savings Goals</h1>
  <p class="lede">What the household is saving for. Add funds whenever there is money left over — every addition moves the bar and the dashboard.</p>
  <div class="grid-2-equal">
  ${state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return `<section class="card" aria-label="${esc(g.name)}">
      <div class="goal-head"><h2>${esc(g.name)}</h2><span class="pill pill-ok">${pct}%</span></div>
      <p class="goal-amounts">${formatRp(g.saved)} saved of ${formatRp(g.target)} · ${formatRp(g.target - g.saved)} to go</p>
      <div class="meter"><span style="width:${Math.min(100, pct)}%"></span></div>
      <p class="stat-sub">${esc(g.note)}</p>
      <form class="add-funds" data-goal="${g.id}">
        <input type="number" name="amount" min="10000" step="10000" placeholder="Amount (Rp)" required aria-label="Amount to add to ${esc(g.name)}">
        <button class="btn small" type="submit">Add funds</button>
      </form>
    </section>`;
  }).join('')}
  </div>
  <section class="card" aria-label="Add a goal">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="form-grid">
      <label>Goal name<input type="text" name="name" placeholder="e.g. New fridge" required maxlength="60"></label>
      <label>Target (Rp)<input type="number" name="target" min="100000" step="50000" placeholder="3000000" required></label>
      <label>Already saved (Rp)<input type="number" name="saved" min="0" step="50000" value="0" required></label>
      <div class="form-actions"><button class="btn" type="submit">Create goal</button></div>
    </form>
  </section>`;
}

export function renderReports() {
  const prev = previousMonth();
  const byCat = spentByCategory();
  const thisMonth = totalSpent();
  const diff = thisMonth - prev.spent;
  const barRows = [
    { label: 'Oct', value: prev.spent, color: '#9db3a8' },
    { label: 'Nov', value: thisMonth, color: '#1d6b4a' },
  ];
  const donutRows = CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id] || 0, color: c.color })).filter((r) => r.value > 0);
  const top = [...CATEGORIES].sort((a, b) => (byCat[b.id] || 0) - (byCat[a.id] || 0)).slice(0, 3);
  const avgDay = Math.round(thisMonth / 25);
  return `
  <h1>Reports &amp; Insights</h1>
  <p class="lede">What the numbers say about ${MONTH}, next to October. Two charts, three findings, and what to do about them.</p>
  <div class="cards">
    ${statCard('Spent in November', formatRp(thisMonth), diff >= 0 ? formatRp(diff) + ' more than October' : formatRp(-diff) + ' less than October', diff >= 0 ? 'warn' : 'good')}
    ${statCard('Spent in October', formatRp(prev.spent), 'Previous month, for comparison')}
    ${statCard('Daily average', formatRp(avgDay), 'Per day over 25 days so far')}
    ${statCard('Top category', esc(top[0].name), formatRp(byCat[top[0].id]) + ' — ' + Math.round((byCat[top[0].id] / thisMonth) * 100) + '% of spending')}
  </div>
  <div class="grid-2">
    <section class="card" aria-label="Spending by category chart">
      <h2>Where the money went</h2>
      <canvas id="chart-donut" class="chart" height="260" aria-label="Donut chart of spending by category"></canvas>
      <div class="legend">${donutRows.map((r) => `<span><span class="swatch" style="background:${r.color}"></span>${esc(r.label)} — ${formatRp(r.value)}</span>`).join('')}</div>
    </section>
    <section class="card" aria-label="Month comparison chart">
      <h2>October vs November</h2>
      <canvas id="chart-bars" class="chart" height="260" aria-label="Bar chart comparing October and November spending"></canvas>
      <p class="stat-sub">November is ${diff >= 0 ? 'above' : 'below'} October by ${formatRp(Math.abs(diff))}. The rent payment (${formatRp(1500000)}) landed on 21 November; October's rent was paid on the 30th, so the two months are not directly alike.</p>
    </section>
  </div>
  <section class="card" aria-label="Findings">
    <h2>Three findings</h2>
    <ol class="list-plain">
      <li><strong>Groceries lead spending</strong> at ${formatRp(byCat.groceries)} (${Math.round((byCat.groceries / thisMonth) * 100)}% of the month). Two market runs a week, with a list, would cut impulse buys.</li>
      <li><strong>Dining out is small but frequent</strong> — ${formatRp(byCat.dining)} across several small meals. Packing lunch three days a week saves about ${formatRp(200000)} a month.</li>
      <li><strong>Utilities rose ${formatRp((byCat.utilities) - prev.byCategory.utilities)} over October</strong>, mostly the internet top-up. Check whether the 50 Mbps plan still fits, or share the cost with the data top-up.</li>
    </ol>
    <p><a class="btn ghost small" href="#/transactions">Review transactions</a> <a class="btn ghost small" href="#/budgets">Adjust budgets</a></p>
  </section>`;
}

export function drawReportCharts() {
  const donut = document.getElementById('chart-donut');
  const bars = document.getElementById('chart-bars');
  const byCat = spentByCategory();
  if (donut) {
    drawDonut(donut, CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id] || 0, color: c.color })).filter((r) => r.value > 0));
  }
  if (bars) {
    drawBarChart(bars, [
      { label: 'Oct', value: previousMonth().spent, color: '#9db3a8' },
      { label: 'Nov', value: totalSpent(), color: '#1d6b4a' },
    ]);
  }
}
