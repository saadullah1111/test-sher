# Employee Performance Management

An Angular app for admins and managers to search employees, review performance and attendance,
compare two employees and manage employee document records. Data comes from a JSON Server mock API.

Built with Angular 20, PrimeNG, Tailwind CSS, Chart.js and RxJS.

## Features

- **Dashboard:** total and active employees, average latest score, top performer(s) and
  department-wise counts. All values are calculated from API data.
- **Employee list:** search by name, code or ID (debounced), filter by department, status and score
  range, sort by name or score, paginate with page-size selection, and reset filters.
- **Employee report:** profile, monthly score chart, attendance, tasks and a latest-vs-previous
  month comparison. The report is loaded with `forkJoin`; tasks load independently.
- **Documents:** pick a PDF, DOC or DOCX file (max 2 MB), remove the selection, save its metadata,
  list the employee's documents and delete them.
- **Comparison:** pick two different employees and compare score, attendance, tasks, late
  submissions and the monthly score trend. The better value is highlighted.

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

Start the mock API and the Angular app together with one command:

```bash
npm run dev
```

Or start them separately in two terminals:

```bash
npm run start:api
```

```bash
npm start
```

The app runs at `http://localhost:4200/`; JSON Server runs at `http://localhost:3000/`.

## Mock API

The supplied `db.json` is served by JSON Server `0.17.4` (pinned exactly in `package.json`). The
base URL is set in `src/app/app.config.ts`.

| Endpoint | Used for |
|---|---|
| `GET /employees`, `GET /employees/:id` | List, dashboard, comparison and report profile |
| `GET /performance`, `GET /performance?employeeId=` | Scores, chart, dashboard and comparison |
| `GET /attendance?employeeId=` | Attendance on the report and in the comparison |
| `GET /tasks?employeeId=` | Task list on the report |
| `GET /departments` | Filter options, labels and dashboard counts |
| `GET /documents?employeeId=`, `POST /documents`, `DELETE /documents/:id` | Document records |

JSON Server writes changes back to `db.json`, so uploading or deleting a document modifies that
file. Restore it with `git checkout db.json` to reset the data.

## Document upload limitation

Document upload is simulated: the app sends document metadata (employee ID, filename, size, MIME
type, and upload date) to JSON Server. It does not upload or store the file's binary contents.

## Architecture

```text
src/app/
  core/        Code shared across features
    config/      API base URL token and theme
    data-access/ One HTTP service per API resource
    domain/      Pure calculation functions (scores, attendance, tasks, filtering, chart data)
    http/        Error interceptor and ApiError
    layout/      App shell
    models/      Interfaces for Employee, Department, Performance, Attendance, Task, Document
  shared/      Reusable presentational components (loading, error, empty and status states)
  features/    One folder per feature, lazy-loaded through its routes file
    <feature>/
      pages/        Routed screens
      components/   Presentational components
      data-access/  Facades that combine core services for one screen
      models/       Types used only by this feature
      domain/       Pure functions used only by this feature
```

Decisions behind this layout:

- HTTP calls only live in `core/data-access`. Components never use `HttpClient`.
- Calculations are pure functions in `domain/`, so they are unit tested without Angular and are not
  repeated in templates.
- A facade only combines existing services for one screen. It never repeats endpoint URLs.
- Logic shared by several features lives in `core/domain`; logic for one feature stays in that
  feature.

## Where each requirement lives

| Assessment section | Implemented in | Covered by tests |
|---|---|---|
| A. Dashboard | `buildDashboardSummary`, `DashboardFacade`, dashboard components | `dashboard-summary.spec`, `dashboard.page.spec` |
| B. List, search, filters, sort, paging | `filterEmployees`, `sortEmployees`, `EmployeeFiltersComponent`, `EmployeeTableComponent` | `employee-filtering.spec`, `employee-filters.spec`, `employee-list.page.spec` |
| C. Performance report | `EmployeeReportPageComponent`, `EmployeeReportFacade`, `getPerformanceChartData` | `employee-report.page.spec`, `employee-report.facade.spec`, `performance-chart-data.spec` |
| D. Documents | `EmployeeDocumentsComponent`, `getDocumentFileError`, `DocumentApiService` | `document-file-validation.spec`, `employee-documents.spec`, `document-api.service.spec` |
| E. Comparison | `ComparisonPageComponent`, `ComparisonFacade`, `EmployeeComparisonResultsComponent` | `comparison.page.spec` (selection and stale responses). The better-value highlighting has no unit test. |
| 5. Parallel calls | `EmployeeReportFacade.getRequiredData` and `getTasks` | `employee-report.facade.spec`, `employee-report.page.spec` |
| 7. Services, forms, debounce, error handling | `core/data-access`, `EmployeeFiltersComponent`, `apiErrorInterceptor` | `employee-filters.spec`, `api-error.interceptor.spec` |

The nine logic challenges from section 6:

| # | Challenge | Function (all in `core/domain`) | Tests |
|---|---|---|---|
| 1 | Highest performer | `getTopPerformers` | `performance-calculations.spec` |
| 2 | Average latest score | `getAverageLatestScore` | `performance-calculations.spec` |
| 3 | Latest score below 60 | `getEmployeesBelowScore` | `performance-calculations.spec` |
| 4 | Attendance below 75% | `getEmployeesBelowAttendance` | `attendance-calculations.spec` |
| 5 | Group by department | `getEmployeeCountsByDepartment` | Indirectly, through `dashboard-summary.spec` |
| 6 | Sort without mutating | `sortEmployees` | `employee-filtering.spec` |
| 7 | Month-over-month change | `getMonthOverMonthChange` | `performance-calculations.spec` |
| 8 | Completed and pending totals | `getTaskTotals` | `task-calculations.spec` |
| 9 | Defensive handling | `isValidScore`, `isValidMonth`, and `null`-safe parameters on every function above | Null, empty and invalid cases in each spec |

## API flow and RxJS

How the report page loads its data:

```mermaid
flowchart LR
  route["Route id /employees/:id"] --> core["switchMap: forkJoin"]
  route --> tasks["switchMap: GET /tasks"]
  core --> e["GET /employees/:id"]
  core --> p["GET /performance"]
  core --> a["GET /attendance"]
  init["Page init"] --> dept["GET /departments (separate, optional)"]
```

**Employee report (`/employees/:id`)**

- `forkJoin` starts the employee, performance and attendance requests together. The page shows one
  loading state, renders only when all three succeed, and shows an error with a Retry button if any
  fails. It never shows partial data.
- Tasks are a separate stream, so a task failure only affects the Tasks section and has its own
  Retry.
- Departments are loaded separately and only supply the department name. If that call fails, the
  report shows `ID <n>` instead of a name.
- The route ID drives `switchMap`. When the ID changes or Retry is pressed, the previous request is
  cancelled, so a slow response for an earlier employee cannot overwrite the current report.
- An invalid ID in the URL shows an error without calling the API.

**Comparison**

- Selecting an employee starts a `forkJoin` of performance and attendance for both employees.
  `switchMap` cancels the previous comparison when the selection changes.
- The second dropdown hides the first selection, so the same employee cannot be chosen twice.

**Errors**

- `apiErrorInterceptor` converts HTTP failures into an `ApiError` with a readable message (server
  unreachable, not found, server error). Pages add a short prefix such as
  `Employee tasks could not be loaded:`.

**Subscriptions**

- Subscriptions use `takeUntilDestroyed`, and `switchMap` replaces manual unsubscribing where a
  request can be replaced.
- Plain `subscribe` is used for one-off loads, such as the employee list on the comparison page.
  `switchMap` is used only where a new action should cancel the previous request.

## Performance decisions

- **Search:** typing is debounced by 350 ms with `distinctUntilChanged`. Filtering and sorting run
  locally on data that was loaded once, so no API call is made per keystroke.
- **OnPush:** used on presentational components that depend only on their inputs and events: the
  dashboard cards, employee table, filters, report overview, performance chart and comparison
  results. Pages and the documents component stay on default change detection because they update
  fields inside subscriptions.
- **Computed once:** the dashboard summary is built once after loading and not by getters on every
  change-detection pass. This also gives the OnPush dashboard components stable inputs.
- **Lazy loading:** each feature is loaded through `loadChildren` or `loadComponent`.

## Design decisions

**Why does the report use `switchMap` but the comparison's employee list does not?**
`switchMap` is for requests that a newer action can replace: changing the route ID, pressing Retry,
or changing a comparison selection. The employee list is one request on page load with nothing to
replace, so a plain `subscribe` with `takeUntilDestroyed` is simpler to read.

**Why is OnPush only on some components?**
OnPush skips a component until an input reference changes or one of its own events fires. That
suits presentational components. The pages and the documents component change fields inside
subscriptions (loading flags, selected file), so they would need `markForCheck` or signals. I kept
them on default change detection instead of adding that.

**Why are the facades so thin?**
A facade only combines the core services for one screen, so a page does not need to know which
requests make it up. It holds no state and caches nothing, because the assessment did not need it.
Some methods, such as `getTasks`, simply pass through; I kept them so each page has a single
dependency to mock in tests.

**Why does an invalid latest score not fall back to the previous month?**
Showing last month's score as if it were the latest would be misleading. The employee shows as
having no latest score, and the rest of the report still renders.

**Why are departments loaded outside the report's `forkJoin`?**
The assessment names exactly three required calls. A department name is only a label, so its failure
must not block the report. The overview shows `ID <n>` when the name is unavailable.

## Business rules and assumptions

- The employee comparison includes late submissions; fewer late submissions are treated as the
  better result.
- Average performance score and top performers are calculated from active employees only.
- All employees tied for the highest latest performance score appear as top performers.
- A score counts only if it is a number from 0 to 100. If an employee's latest month has an invalid
  score, the employee has no latest score (an older month is not used instead).
- Month-over-month change compares the two latest recorded months with a valid score. If the
  previous score is zero, percentage change is shown as unavailable.
- Missing comparison values are shown as unavailable and are not ranked.
- The report's "Tasks completed (monthly)" and "Pending tasks (monthly)" cards come from the monthly
  performance records. The "Listed tasks" line counts the rows returned by `/tasks`. The mock data
  does not keep these two in agreement.
- Challenges 3 and 4 are implemented as tested functions (`getEmployeesBelowScore`,
  `getEmployeesBelowAttendance`). The list's "Below 60" filter covers the score case in the UI.

## Build and tests

```bash
npm run build
npm test                                              # watch mode, needs Google Chrome
npm test -- --watch=false --browsers=ChromeHeadless   # single run
```

Unit tests (Jasmine and Karma) cover:

- **Business logic:** latest valid score, average and top performers, employees below a score,
  month-over-month change including a zero previous score, attendance, task totals, filtering and
  sorting without mutating the source array, chart data and file validation.
- **Services and facades:** the API services, the error interceptor and the report facade (the
  three required calls run together and tasks load separately).
- **Components:** the dashboard summary, report page (stale responses, task and report retry,
  department fallback), comparison page and filters.

## AI usage

- **GitHub Copilot** was used for planning and for suggestions to improve code.
- **Claude Code** was used for a final review of the app, follow-up refactors and this README.
