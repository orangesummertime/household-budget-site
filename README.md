# HomeLedger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/orangesummertime/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/orangesummertime/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site that runs entirely from static files in a browser — no network, no account, no build step. It tracks one household's November 2026 books: income, spending, budgets, bills and savings goals, with every control working and every figure tied to a real transaction.

## What it does

- **Dashboard** — income vs spending, savings rate, spending by category, spending through the month, bills still to pay, recent transactions.
- **Transactions** — every expense, filterable by category and searchable by name, with a working add-expense form and delete buttons. Adding one updates the dashboard, budgets and reports at once.
- **Budgets** — a monthly budget per category with progress bars; edit any amount in place and the bars follow.
- **Goals** — savings goals with progress and an add-funds form.
- **Reports** — monthly spending trend, income vs spending, biggest categories, and the month's income.

Data lives only in the browser's localStorage, seeded with the household's real November 2026 records. The "Reset demo data" button in the footer restores the seed books.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — and resize to a phone width to see the mobile layout.

## Layout

- `app/` — the site itself: `index.html`, `style.css`, `data.js` (seed books + store), `views.js` (one render function per page), `charts.js` (canvas charts, no library), `main.js` (hash router + wiring)
- `main.ts` — the make.fun entrypoint: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the site running in a browser
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=j6ctznzy&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
