# Household Budget — a working budget site for one household

![make.fun competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)
![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/airdropjepe45-svg/household-budget-site/rank.svg)
![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/airdropjepe45-svg/household-budget-site/reward.svg)

An entry in make.fun's [Make the best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457) competition.

A complete household budget site that runs in a browser from its own files — desktop and phone,
no network requests, no build step. It opens on a dashboard of the household's November 2026
figures (income, expenses, balance, savings rate, each against last month), and every section is
reached by a link and works:

- **Dashboard** — KPI cards with month-over-month deltas, spending by category (donut), a
  six-month income-vs-expenses trend, recent transactions.
- **Transactions** — the full ledger; add, delete, filter by category and month, search.
- **Budgets** — a monthly limit per category with progress bars and over-budget warnings; limits
  are editable.
- **Bills** — recurring bills with due dates; mark paid, overdue highlighted.
- **Goals** — savings goals with progress; add a contribution.
- **Reports** — monthly summary and category breakdown tables.

All state persists in the browser's local storage; the figures are one household's realistic
month in Indonesian Rupiah. Charts are hand-drawn inline SVG — no libraries.

## Run it

```
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `app/` and `screenshots/` to `out/` and writes `out/dossier.json` with the vendored
make.fun library in `vendor/makefun-frontend.ts`.
