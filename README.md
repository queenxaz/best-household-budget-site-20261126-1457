# RumahBudget — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/queenxaz/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/queenxaz/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A working household budget site for an Indonesian family, built for the
make.fun best-household-budget-site bounty. Static files only: no build step,
no network requests, no libraries.

## What it does

Hash-routed pages, all linked from the top navigation:

- **Dashboard** — monthly income vs spending, savings rate, money left, spending by category, bills still due.
- **Transactions** — add a transaction (it updates the dashboard totals), filter by category or month, delete one.
- **Budgets** — a monthly limit per category with progress bars and over-budget warnings.
- **Bills & Due Dates** — every bill in due-date order; mark a bill paid and the totals update.
- **Savings Goals** — goals with progress bars; add funds to any goal, or create a new one.
- **Reports & Insights** — hand-rolled canvas donut + bar charts, October vs November, and three findings.

Figures are realistic for a household in Bekasi: Rp 8.500.000 monthly income
(salary + side income), Rp 4.864.000 spent so far in November 2026.

## Run it

```sh
node serve.ts   # http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `app/index.html` — page shell and navigation
- `app/css/main.css` — look and layout
- `app/js/data.js` — seed figures for November 2026
- `app/js/state.js` — state, totals, persistence
- `app/js/charts.js` — hand-rolled canvas charts
- `app/js/pages.js` — one renderer per page
- `app/js/app.js` — hash router and event wiring
- `main.ts` — entrypoint: copies `app/` + `screenshots/` to `/output`, writes `dossier.json`
