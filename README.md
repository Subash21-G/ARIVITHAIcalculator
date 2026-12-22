# ARIVITHAI Nutrition

The Angular 22 homepage calculates nutrition from 13,225 USDA records. See [nutrition setup, migrations and limitations](docs/nutrition.md). The original calculator remains at /basic with GST, discounts, themes and history.

## Run locally

Requires Node.js 24.15 or newer. In PowerShell use `npm.cmd` if script execution blocks `npm.ps1`.

```powershell
npm.cmd ci
npm.cmd start
```

Open `http://localhost:4200`. Run `npm.cmd run build` for a production build. See `docs/` for requirements, architecture and tests.

To test the PWA locally, build it and serve `dist/arivithai-calculator/browser` on `localhost` using a static server. The development server does not test production offline caching.
