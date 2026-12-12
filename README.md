# Employee Performance Management

## Requirements

- Node.js `22.18.0` is the tested version and is recorded in `.nvmrc`.
- Angular 20 supports Node.js `^20.19.0 || ^22.12.0 || >=24.0.0`; other Node versions may not work.
- npm 10 or later is recommended. `package-lock.json` records the dependency versions.
- PrimeIcons provides the application icons and is imported globally from `src/styles.css`.

## Install

Use Node.js 22.18.0, then install the locked dependencies:

```bash
npm ci
```

If you use nvm, run `nvm use 22.18.0` first.

## Run locally

Start the mock API and Angular app in separate terminals:

```bash
npm run start:api
```

```bash
npm start
```

The app runs at `http://localhost:4200/`; JSON Server runs at `http://localhost:3000/`.

## Document upload limitation

Document upload is simulated: the app sends document metadata (employee ID, filename, size, MIME
type, and upload date) to JSON Server. It does not upload or store the file's binary contents.

## Assumptions

- The employee comparison includes late submissions; fewer late submissions are treated as the
  better result.
- Average performance score and top performers are calculated from active employees only.
- All employees tied for the highest latest performance score appear as top performers.
- If the previous month's score is zero, percentage change is shown as unavailable.
- Missing comparison values are shown as unavailable and are not ranked.

## Build and tests

```bash
npm run build
npm test
```

