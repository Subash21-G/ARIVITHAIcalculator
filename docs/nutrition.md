# ARIVITHAI Nutrition

## Running the project

Use Node 24.15 or later with npm. From the project root, run `npm.cmd ci` for a clean checkout. For Angular development run `npm.cmd start` and open http://localhost:4200/. For the local production build run `npm.cmd run build` followed by `npm.cmd run serve:food`. Open http://127.0.0.1:4300/ and wait for the first load and service worker activation before testing offline. Stop either server with Ctrl+C. Different hostnames and ports have separate saved data.

Run `npm.cmd test -- --watch=false` and `npm.cmd run e2e`. Install the Playwright browsers first with `npm.cmd exec playwright -- install` on a clean machine. The browser tests use port 4302. Offline assertions run on desktop and mobile Chromium.

## Audit and implementation

Angular 22.2 standalone components, Angular Router, Decimal.js, Capacitor, signals, SCSS and the production Angular service worker were already installed. The old engine handles arithmetic, GST and discount expressions. Those operations have different semantics from scaling nutrient records, so the nutrition engine uses Decimal.js independently. There was no existing web API or relational database. The old testing server needed deep-link support after moving arithmetic from / to /basic. The new server handles Angular navigation routes. The React Native app and Android build are separate targets and were left alone.

A pre-change archive of tracked Angular source, public assets, tests and selected configuration is in nutrition-before.zip on this workstation. The original history and preferences key remains arivithai:v1. The dashboard uses the same theme and language settings. Implementation order was catalog and engine, then meal and recipe state, comparison, tracking, reports and local API validation.

## Data and migrations

[USDA FoodData Central downloads](https://fdc.nal.usda.gov/download-datasets/) provide the [SR Legacy April 2018 CSV](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip) and [FNDDS October 2024 CSV](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2024-10-31.zip). To rebuild, download those as sr.zip and survey.zip, then run `python scripts/catalog.py sr.zip survey.zip` followed by the build. Python is only needed for reimport. The catalog includes 7,793 legacy records and 5,432 survey records. The import date is not an independent verification of each value. Food names, IDs and values come from the source files. Preparation keywords, aliases and short names are search aids. The survey archive uses nutrient numbers which must be mapped to FDC nutrient IDs before merging. Recheck the mapping when changing releases.

Values are per 100 g edible food. The engine uses the published kcal value and preserves unknowns. The ring visualizes approximate relative protein, carbohydrate and fat energy using 4/4/9. It does not replace published kcal. A dash means unavailable, an asterisk means partial. Unit conversions use exact mass constants, USDA serving weights, or a measured reference weight on a user label. For records with an explicit fl oz weight, ml and L use 29.5735295625 ml per US fluid ounce. No generic cup or plate size is applied. Recipe portions scale ingredient totals by cooked yield or serving count. Added or lost water and cooking retention are not modeled separately. Prices refer to gross purchased grams. Currency is a display choice only.

On first use IndexedDB creates arivithai-food version 1 with a library store. Saved meals and recipes contain snapshots, so deleting a custom label does not alter history. Only saved work survives a reload. Concurrent tabs can overwrite the last saved snapshot. Back up important reports before clearing site data. There is no cloud backup.

The optional Node 24 server reuses the project runtime and built-in SQLite. It applies server/001.sql to an in-memory database at launch, imports the built catalog and enables query-only mode. There is no migration of personal data. Personal tables are reserved for future use. GET /api/foods?q=idli&offset=0 returns up to 30 matches. GET /api/foods/169757 returns a record. The local API has a shared limit of 120 requests per minute. The frontend uses the same catalog via /foods.json for offline access and does not require the search API. No keys or connection strings are needed. Serve only on loopback. Production multi-user hosting needs a separate security review, persistent storage, authenticated isolation and per-client limits.

## Using the tools

Use the search and preparation selectors to choose a record. Change the amount, then add it. The Selected food and Meal total controls switch between the preview and committed entries. Food calculator, Recipes and Compare share the working list. Save before resetting or loading another list. Meal tracker logs the full list. Log individual recipe portions by entering their values as a custom food. Reports use the selected ending date with a rolling 1, 7 or 30 day window. Excel export uses SpreadsheetML XML. Print / PDF opens the browser print dialog. Copy requires clipboard permission.

The adult calculator uses the [Mifflin–St Jeor equation](https://pubmed.ncbi.nlm.nih.gov/2305711/) for resting energy. Activity multipliers, goal adjustments and the illustrative 20/50/30 macro split are app assumptions. The calculator hides results outside its supported ranges. Reference targets use a subset of [FDA Daily Values](https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels). These are general estimates and cannot diagnose nutrient deficiencies. The dashboard tracks water entered separately.

## Remaining scope

Tamil navigation and selected aliases are partial. Coverage varies by food and preparation. No IFCT, ICMR-NIN or live commercial label feed is included. Barcode image detection depends on browser support and matches only locally saved labels. AI photo recognition, external barcode lookup, account management and synchronization are absent. Allergen, gluten, diet classifications, glycemic index and load, comprehensive omega totals, retention and verified edible yield tables are unavailable. The catalog is a single initial download of approximately 15 MB before compression. This build has no clinical validation, full accessibility audit, native release testing or production deployment.

## Change inventory

- Added src/app/nutrition/{desk.ts,desk.html,desk.scss,engine.ts,engine.spec.ts,store.ts,store.spec.ts,reports.ts}, public/foods.json, scripts/catalog.py, server/{001.sql,index.mjs}, e2e/nutrition.spec.ts and this document.
- Updated README.md, package.json, playwright.config.ts, ngsw-config.json, public/manifest.webmanifest, public/privacy-policy.html, src/index.html, src/app/{app.ts,app.html,app.scss,app.routes.ts,core/i18n/i18n.ts} and e2e/calculator.spec.ts.
- No existing project files were removed.

## Local verification on 21 December 2026

Production build passed. All 89 unit tests passed. Playwright passed 50 tests and skipped two Chromium-specific offline cases on Firefox and WebKit. The workflow checks console and page errors, meal changes, the raw and cooked records, Tamil search, saved data, cooked portions, downloads and offline reload. The API, custom serving, price and dashboard tests passed across all four browser profiles. A separate localhost check covered all navigation sections at 360 px. Barcode camera hardware and the operating system PDF dialog were not tested. The survey record for human milk has no nutrient data in the imported file and displays unavailable values.
