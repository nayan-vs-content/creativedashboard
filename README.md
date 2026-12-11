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
- Creative library: search, format filters, ascending/descending sorting, clickable column headings, cards/table views, and drilldowns.
- Custom dashboards: select any number of KPIs, choose/reorder sections, save named layouts and filters, reload or delete saved dashboards.
- What’s working: Working, Not working, Mixed signals, and Insufficient data, with editable evidence thresholds and performance targets.
- Workshop funnel: attendance, pitch conversion, enrolments, certificate revenue, and refunds.
- Comparisons by format, message, creator, program, brand, and market.
- Experiment board and saved views, stored in the browser's localStorage.
- Metric library: full-funnel definitions and 66 Meta metric definitions with category/source/availability filters, favourites, formulas, and one-click additions to the custom dashboard.
- CSV exports, research brief, and proposed Meta + internal database contract.

## Files

| File | Purpose |
| --- | --- |
| `dist/index.html` | Dashboard shell |
| `dist/style.css` | Responsive styles |
| `dist/app.js` | Synthetic data, calculations, and base views |
| `dist/features.js` | Sorting, custom dashboards, metric discovery, and performance rules |
| `dist/features.css` | Styles for the additional controls and views |
| `tests/dashboard.test.cjs` | Dependency-free regression tests |
| `dist/implementation.html` | Research and implementation handoff |
| `dist/data-contract.json` | Proposed source schema and integration contract |

The `dist` directory is the editable application source for this buildless prototype. Fonts load from Google Fonts, with system-font fallbacks. The repository contains no credentials or live performance data.

## Connecting real data

Read the implementation brief and data contract first. Map the internal database schema and captured ad IDs to a read-only backend ingestion path. Replace synthetic facts with authenticated API responses after reconciling spend, registration cohorts, payments, refunds, currencies, and timestamps. Keep credentials on the backend and add role-based access before using live internal data.

The prototype's acquisition windows are fixed historical demo periods. Meta attribution and DB attribution remain distinct. Planned metrics in the dictionary are specifications, not implemented integrations.

## Validation

```sh
node --check dist/app.js
node --check dist/features.js
node --test tests/dashboard.test.cjs
python3 -m json.tool dist/data-contract.json > /dev/null
```

Initial validation covered weighted ratios, collections reconciliation, funnel nesting, static-video exclusions, Day 2 eligibility, navigation, filtering, drilldowns, experiment handoff, and CSV export.

## Sharing

This repository is private and contains synthetic sample data only. Invite your teammate as a GitHub collaborator before sharing the repository URL. They can clone it using their authorized GitHub account and run it locally. Saved layouts, favourites, targets, and experiments stay in each browser; they do not sync across teammates or devices. Keep any future live-data deployment behind authentication.

## Performance rules

Default evidence gate: at least ₹10,000 spend and 100 registrations, with valid ROAS, show-up, and refund metrics. Below this gate the signal is **Insufficient data**. With enough evidence, **Working** means collection ROAS ≥ 2×, show-up ≥ 45%, and refund value ≤ 8%; **Not working** means ROAS or refunds fail; **Mixed signals** means only attendance fails. Edit targets in the performance view. These are configurable sample targets, not calibrated business recommendations, and recent cohorts remain provisional.

CSV exports follow the active filters and ordering. Custom-dashboard exports contain the selected KPI totals and prior-period values. Saved layouts include brand, program, market, and acquisition window.

## Countries

The Market selector includes 27 countries grouped by region, plus All markets and International (excluding India). Country filters apply to current/prior periods, charts, creative details, metric values, performance signals, saved dashboards, and CSVs. Compare & learn can group by Country. Existing saved India/International filters remain compatible.

Country values are illustrative: each original synthetic creative-day record is assigned to exactly one country. India fixtures remain in India; international fixtures rotate across 26 countries. This preserves the existing global/India/international totals, avoids copying the full international spend into every country, and keeps counts and funnel relationships intact. Some brand/program/country combinations have no sample records. All reporting remains in INR. This is not actual country delivery or a live Meta country breakdown.

## Metrics, calculations, dates, and video

- **Meta metrics:** 66 typed definitions cover delivery, traffic, video, conversion events/value, engagement, and ad-level diagnostics. Exact provider mappings appear in the library. Metrics without sample facts remain null, with a Needs dashboard sync label. Reach/unique metrics are never summed; all, link, and outbound clicks are separate.
- **No KPI-count cap:** layouts can contain any number of selectable metrics, with responsive wrapping and reordering.
- **Calculated metrics:** Build a metric in the library or custom dashboard. Use numeric field keys, constants, +, -, *, /, and parentheses. Percent formats expect fractions. The parser never executes JavaScript; it rejects unknown fields and cycles. Null inputs, zero denominators, and non-finite results stay null. Formulas evaluate after aggregating the filtered facts and save in this browser.
- **Custom dates:** choose Custom date range, enter inclusive start/end dates, then Apply. Maximum window: 366 days; invalid and future dates are rejected. The preceding comparison uses the same number of days. Incomplete sample coverage is disclosed and unavailable prior comparisons are blank. Saved dashboards and exports preserve both dates. Historical sample presets stay anchored to the fixture end (6 Dec 2026); Today uses Asia/Kolkata.
- **Video player:** video creatives open an HTML5 player with native controls, play/pause/replay, retry, inline playback, and cleanup when the dialog closes. The bundled six-second H.264/yuv420p fast-start MP4 is a silent motion demonstration, not an actual ad. Static creatives remain static.

### Live integration status

Composio Meta MCP authorization and ads_read were verified on 11 Dec 2026, including a successful read of real Outskill insights. The requested scope is all GrowthSchool and Outskill ad accounts. No private reporting rows, tokens, or signed ad-media URLs are included in this repository.

The website remains a static sample-data application. The Sites plugin eligibility/setup tool was unavailable in this environment, so an authorized hosted connector and renewable real-ad video URLs could not be configured. MCP access in the chat does not automatically give a deployed website access. Do not label this deployment as live. A future backend must maintain account-specific currency/timezone, attribution windows, pagination, fresh media URLs, and visitor authorization. Never combine INR/USD/SGD amounts without explicit FX conversion, and never add Meta purchases to DB collections.

New application modules: `reporting.js` (dates), `meta-metrics.js` (definitions), `metric-builder.js` (safe formulas), and `media.js` (playback). Run `node --test tests/dashboard.test.cjs` for the regression suite.

Creative Library prioritizes Meta Ads metrics across cards, detail views, tables, sort options, and CSV exports. DB outcomes follow in a separate section. Campaign and ad set filters cascade with brand/program, persist in saved views and dashboards, and constrain both Meta and attributed DB totals. Hierarchy names and IDs are synthetic sample metadata, not synced Meta campaign records.
