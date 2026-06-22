# Tom Burtons — Cashier Training Simulator

A browser-based cashier training game built with plain **HTML, CSS, and JavaScript** (no build
step, no frameworks). It teaches the flow of a quick-service coffee-shop point-of-sale terminal:
read the order, ring it in, take payment, and make correct change.

> Branding, menu, and artwork are original. The interface is *inspired by* a generic
> quick-service coffee-shop POS for training purposes and uses no third-party trademarks or assets.

---

## Features

- **Start screen** to pick a **game mode** and **difficulty**.
- **Difficulties**
  - **Basic** — drinks & baked goods only, no modifications, no timer.
  - **Expert** — adds food and modifications (cream/sugar/milk/shots/toasted/cheese/combos) and a per-order timer.
  - **Master** — bigger orders, tighter timer, trickier change.
- **POS terminal** with category tabs, item grid, a modifier panel, and a live receipt with subtotal, 13% tax, and total.
- **Checkout** with **cash or card**. Cash opens a **drawer** where you build exact change from bills and coins (Canadian-style, rounds to the nearest 5¢, no pennies).
- **Per-order grading** out of 100 (items 60 / payment 25 / speed 15) with a letter grade and breakdown. Good orders can earn tips.
- **Standard Shift**: 7 days, increasing customers each day, a 1–5 star daily rating, and a **paycheck** sized to the length of the day — which then drains into rent/groceries/bills in a short **bank cutscene** (leaving you $2–4).
- **Endless Rush**: no days, a shrinking timer, and a 3-strike lose condition. Best run is saved locally.

## Run it locally

Just open `index.html` in any modern browser — no server required.

Or serve it (optional):

```bash
# Python
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
CashierGame/
├── index.html          # markup + screen containers
├── css/
│   └── styles.css       # all styling
├── js/
│   ├── data.js          # menu, modifiers, denominations, difficulty config
│   ├── customers.js     # order generation, line pricing & matching
│   ├── pos.js           # POS terminal UI + cart
│   ├── checkout.js      # tender + cash-drawer change system
│   ├── game.js          # engine: state machine, scoring, days, paycheck, endless
│   └── main.js          # boot, start-screen selection, routing
├── app.yaml             # Google App Engine config (static hosting)
├── .gcloudignore
├── .gitignore
└── README.md
```

## Push to GitHub

```bash
cd CashierGame
git init
git add .
git commit -m "Initial commit: Tom Burtons cashier training sim"
git branch -M main
git remote add origin https://github.com/<your-username>/CashierGame.git
git push -u origin main
```

## Deploy to Google Cloud (App Engine)

The included `app.yaml` serves the game as a static site on App Engine's standard environment.

```bash
# one-time setup
gcloud auth login
gcloud config set project <your-gcp-project-id>
gcloud app create        # only if the project has no App Engine app yet

# deploy
gcloud app deploy
gcloud app browse        # opens the live URL
```

### Alternative: Google Cloud Storage static hosting

```bash
gsutil mb gs://<your-bucket-name>
gsutil -m cp -r index.html css js gs://<your-bucket-name>
gsutil web set -m index.html gs://<your-bucket-name>
gsutil iam ch allUsers:objectViewer gs://<your-bucket-name>
```

## Customising

- **Menu & prices** — edit `js/data.js` (`CATEGORIES`, `MODS`, `SIZES`).
- **Difficulty tuning** — `DIFFICULTY`, `customersForDay()`, and `ENDLESS` in `js/data.js`.
- **Scoring weights** — `scoreOrder()` in `js/game.js`.
- **Paycheck & bank cutscene** — `endDay()` and `renderBankFlow()` in `js/game.js`.

## License

You own this code. Add a `LICENSE` file (MIT is a common choice) before publishing publicly.
