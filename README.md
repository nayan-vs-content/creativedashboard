# GrowthOS — GrowthSchool × Outskill

Interactive creative and full-funnel performance dashboard prototype, inspired by Motion's reporting workflows.

**All displayed performance figures, creative previews, and recommendations are synthetic sample data. Meta Ads and the internal database are not connected.**

## Run locally

No build step or npm dependencies are required. Clone the repository, enter the directory, and start a server with Python 3:

```sh
git clone https://github.com/nayan-vs-content/creativedashboard.git
cd creativedashboard
python3 -m http.server 4318 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4318 in your browser. Stop the server with Ctrl+C.

## Included

- Overview: spend, registrations, collections, ROAS, and trends.
- Creative library: search, format filters, sorting, cards/table views, and drilldowns.
- Workshop funnel: attendance, pitch conversion, enrolments, certificate revenue, and refunds.
- Comparisons by format, message, creator, program, brand, and market.
- Experiment board and saved views, stored in the browser's localStorage.
- Searchable library of 62 proposed metrics, with formulas and coverage status.
- CSV exports, research brief, and proposed Meta + internal database contract.

## Files

| File | Purpose |
| --- | --- |
| `dist/index.html` | Dashboard shell |
| `dist/style.css` | Responsive styles |
| `dist/app.js` | Synthetic data, calculations, and interactions |
| `dist/implementation.html` | Research and implementation handoff |
| `dist/data-contract.json` | Proposed source schema and integration contract |

The `dist` directory is the editable application source for this buildless prototype. Fonts load from Google Fonts, with system-font fallbacks. The repository contains no credentials or live performance data.

## Connecting real data

Read the implementation brief and data contract first. Map the internal database schema and captured ad IDs to a read-only backend ingestion path. Replace synthetic facts with authenticated API responses after reconciling spend, registration cohorts, payments, refunds, currencies, and timestamps. Keep credentials on the backend and add role-based access before using live internal data.

The prototype's acquisition windows are fixed historical demo periods. Meta attribution and DB attribution remain distinct. Planned metrics in the dictionary are specifications, not implemented integrations.

## Validation

```sh
node --check dist/app.js
python3 -m json.tool dist/data-contract.json > /dev/null
```

Initial validation covered weighted ratios, collections reconciliation, funnel nesting, static-video exclusions, Day 2 eligibility, navigation, filtering, drilldowns, experiment handoff, and CSV export.

## Sharing

This repository is public and contains synthetic sample data only. Share the repository URL with your teammate; they can download or clone it and run the source locally using the command above. Keep any future live-data deployment behind authentication.
