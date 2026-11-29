# AdigunPowerLab

Electrical & Engineering Power Studio · Hephzibah Behulah → HB Elektroniker → AdigunPowerLab.

A local-first React and TypeScript workspace for load studies, circuit design, energy planning and customer documents. New projects start empty. The production workspace has 20 menu destinations, 7 opt-in reference projects, 51 engineering worksheets and 1,925 distinct Component Bank records across 20 represented categories. The generated coverage manifest records supported mappings and the remaining gap to the 10,000-record target.

## Run

Requires a compatible Node.js release (tested with Node 24) and npm.

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

Browser verification:

```sh
npx playwright install chromium
npm run test:browser
npm run test:offline
```

Dependencies are pinned in `package-lock.json`. Vite builds the client as static assets. The production Cloudflare Worker serves them and handles account access through Supabase. Project files, measured datasets and billing drafts use local browser storage. Deployment credentials and account configuration belong in the hosting environment.

## Working features

- POWERGRID LAB simulations, equipment visuals, bundled workspace walkthroughs and source-linked field studies.
- Empty/new projects, IndexedDB saves, undo/redo, named scenario copies, local revisions, trash/restore, JSON and CSV import preview/export.
- Electrical kW, kVA, nameplate current, shaft-output motor and explicit P/Q entry; single-phase, L–L, balanced three-phase and DC models with stated assumptions.
- Distinct on-state current, demand allowance and energy duty; signed reactive power, phase and fundamental neutral currents, circuit assignments and phase-balancing previews.
- Editable radial topology with dependency-aware commands, saved notes/coordinates, spatial graph view, SVG/vector PDF export, equipment selection and calculated-flow animation. Cumulative source-to-load routes keep voltage, phase/neutral current, losses and conductor-capacity checks separate.
- Cancellable calendar simulation in a worker, IANA timezone/DST handling, operating-window unions, seasonal/date exceptions, timed duty and start events, accessible timeline controls and interval exports.
- Chronological entered PV/wind profiles, battery state/limits/dispatch, grid import/export and declared critical-load/outage constraints; reviewed EV and flexible-process scheduling under site and conservative phase limits.
- All 51 toolbox forms with validated inputs, opt-in examples, formula traces, exports and manual evidence requirements. See [tool methods](docs/TOOL_METHODS.md).
- Dated/weekday tariff bands with exact fractional boundaries, aligned/rolling demand windows, carbon assumptions and bounded scenario comparisons. Separate customer billing drafts retain decimal-safe quantities, prices, tax/discount, backups, direct Unicode PDFs and print layouts. Selected engineering sections and model-derived BOM items feed reviewed estimates.
- Local deterministic Adigun BOT with actual result explanations, missing inputs, preview/confirmation for load and phase proposals, and real report export.
- Dark/light/system themes, reduced-motion settings and English/German/Yoruba/Nigerian Pidgin interface dictionaries. Detailed diagnostic/technical prose coverage and review limits are recorded honestly.

## Engineering scope

Results are planning calculations under entered assumptions. A successful worksheet check is not installation approval. Licensed standards tables, manufacturer coordination/curve datasets, physical verification, live telemetry and connected generative AI are not invented or supplied by this build. Manual evidence fields keep unavailable checks incomplete. See [calculation methods](docs/CALCULATION_METHODS.md), [data sources](docs/DATA_SOURCES.md) and [known limitations](docs/KNOWN_LIMITATIONS.md).

The durable product specification is `AdigunPowerLab  Pursuing Goal prompt.txt`. [PROJECT_STATUS.md](PROJECT_STATUS.md) and the [acceptance matrix](docs/ACCEPTANCE_MATRIX.md) distinguish implemented behavior from remaining requirements; the remaining acceptance and catalogue work is tracked there.

## Data and offline use

Engineering projects and local history use IndexedDB. Customer bills have their own IndexedDB drafts and explicit JSON backup/import. Measured-data CSV imports and their validated backups use a separate local store. Use Workspace backup to preserve projects, scenarios, revisions, bills and saved measured datasets in one reviewed archive; individual exports remain available. Browser storage is not remote backup. Imports are reviewed before changing a project, and unsupported/malformed files preserve the current work. The production build caches its scoped application assets for offline reopening after a successful first load. Development mode does not register an offline worker.

## Deployment

The validation workflow builds a release artifact after type checking, tests and browser and offline verification. The publish workflow uses the validated main revision for the production Cloudflare Worker and runs GitHub Pages publication for a public repository. The public site release marker identifies the deployed commit. Engineering Reference serves the calculation methods with the application. The GitHub issue form requires repository access when the source repository is private. See [deployment](docs/DEPLOYMENT.md).

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [User guide](docs/USER_GUIDE.md) · [Reference manifest](docs/REFERENCE_MANIFEST.md) · [Migration](docs/LEGACY_MIGRATION.md) · [Test evidence](docs/TEST_EVIDENCE.md) · [Performance](docs/PERFORMANCE.md).

The approved corporate image remains unchanged. Its provenance and the bundled Unicode font license are recorded in the reference manifest. Reference repositories were read-only during implementation.
