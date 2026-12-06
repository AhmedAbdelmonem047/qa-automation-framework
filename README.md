# QA Automation Framework

A TypeScript automation project using Playwright for UI and API testing. The UI suite targets SauceDemo; the API suite targets Restful Booker. These are independent applications and do not share test data.

## Features

- Page Object Model for login, inventory, cart, and checkout.
- Shared Playwright fixtures for authenticated/unauthenticated browser pages and API request contexts.
- Typed, centralized test data for login, SauceDemo products, checkout, and API bookings.
- UI regression coverage across Chromium, Firefox, and WebKit.
- Chromium visual regression checks with committed platform-specific baselines.
- API tests with authenticated operations, Zod response validation, unique booking data, test-scoped cleanup, and two-worker execution.
- Network interception tests for successful and failed product image responses.
- Postman collection and environment template.
- GitHub Actions workflows for the full suite and visual baseline generation.

## Requirements

- Node.js version compatible with the committed dependencies.
- npm.
- Playwright browser binaries for Chromium, Firefox, and WebKit.
- SauceDemo practice credentials.
- Restful Booker API credentials for authenticated API scenarios.

## Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd qa-automation-framework
npm ci
npx playwright install
```

Create a local `.env` file from the example:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Set the values in `.env`:

```dotenv
# SauceDemo
BASE_URL=https://www.saucedemo.com
SAUCEDEMO_USERNAME=your_saucedemo_username
SAUCEDEMO_PASSWORD=your_saucedemo_password

# Restful Booker API
API_BASE_URL=https://restful-booker.herokuapp.com
API_USERNAME=your_api_username
API_PASSWORD=your_api_password
```

Do not commit `.env`, real credentials, or `playwright/.auth/user.json`. The `.env.example` file contains placeholders only.

## Project structure

```text
qa-automation-framework/
├── .github/
│   └── workflows/
│       ├── playwright.yml
│       └── visual-baselines.yml
├── docs/
│   ├── api-testing.md
│   ├── debugging-findings.md
│   ├── debugging-guide.md
│   ├── defect-reports/
│   │   ├── README.md
│   │   ├── DFR-001-booking-missing-lastname-returns-500.md
│   │   ├── DFR-002-booking-invalid-totalprice-returns-200.md
│   │   └── DFR-003-empty-cart-checkout-zero-value-summary.md
│   ├── test-case-list.md
│   ├── test-tagging.md
│   ├── test-execution-report.md
│   ├── traceability-matrix.md
│   └── test-plan.md
├── fixtures/
│   └── index.ts
├── pages/
│   ├── helpers/
│   │   └── productLocators.ts
│   ├── CartPage.ts
│   ├── CheckoutPage.ts
│   ├── InventoryPage.ts
│   └── LoginPage.ts
├── postman/
│   ├── collections/
│   ├── environments/
│   └── README.md
├── test-data/
│   ├── auth-data.ts
│   ├── booking-data.ts
│   ├── checkout-data.ts
│   └── saucedemo-data.ts
├── tests/
│   ├── api/
│   │   └── booking.spec.ts
│   ├── checkout/
│   │   └── product-checkout.spec.ts
│   ├── helpers/
│   │   └── booking.helper.ts
│   ├── ui/
│   │   ├── auth.spec.ts
│   │   ├── cart.spec.ts
│   │   ├── checkout.spec.ts
│   │   ├── inventory.spec.ts
│   │   ├── network-mocking.spec.ts
│   │   ├── visual.spec.ts
│   │   └── visual.spec.ts-snapshots/
│   └── auth.setup.ts
├── utils/
│   ├── schemas/
│   │   └── booking.schema.ts
│   ├── api-auth.ts
│   └── api-client.ts
├── .env.example
├── .gitignore
├── package-lock.json
├── package.json
├── playwright.config.ts
└── tsconfig.json
```

The real `.env`, generated authentication state, `.git`, `node_modules`, test results, and HTML report are intentionally excluded from this structure summary.

## Test tags

Playwright tests use three tags:

- `@smoke`: a small set of critical checks for login, inventory/cart, a successful purchase, and basic API availability/creation.
- `@regression`: the broader UI and API regression suite. Smoke tests are also included in this suite.
- `@api`: every Restful Booker API test. API tests also carry `@regression`, and selected API checks additionally carry `@smoke`.

Tags are assigned with Playwright's test `tag` option and inherited from tagged `test.describe` groups. See [Test tagging](docs/test-tagging.md) for the exact classification of the current suites.

## Running tests

Run the full configured suite across the API project and all browser projects:

```bash
npm test
```

Run smoke checks (all browser projects plus the API smoke checks):

```bash
npm run test:smoke
```

Run the broader regression suite (Chromium, Firefox, WebKit, and API):

```bash
npm run test:regression
```

Run UI and checkout tests without the API project:

```bash
npm run test:ui
```

Run only API-tagged tests in the API project (configured for two workers):

```bash
npm run test:api
```

Repeat the API suite five times without retries to check parallel isolation:

```bash
npx playwright test --project=api --workers=2 --repeat-each=5 --retries=0
```

Run visual regression tests in Chromium:

```bash
npm run test:visual
```

Update visual baselines only after reviewing an intentional visual change:

```bash
npm run test:visual:update
```

Run TypeScript checks:

```bash
npm run typecheck
```

Open the HTML report after a test run:

```bash
npm run report
```

Other useful commands:

```bash
npx playwright test --list
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
npx playwright test --project=api
npx playwright test --headed
npx playwright test --ui
```

## Reports and debugging

Playwright writes the HTML report to `playwright-report/`. After a test run, open it with:

```bash
npm run report
```

For failed browser tests, the configured artifacts are screenshots, retained videos, and retained traces under `test-results/`. API tests use request contexts rather than browser pages, so browser screenshots and videos are not expected for API failures.

When the Allure Playwright reporter is enabled, generate and open the additional Allure Report 3 view with `npx allure generate allure-results` and `npx allure open allure-report`. Allure is an additional report, not a replacement for the Playwright HTML report.

See [Reporting and failure debugging](docs/debugging-guide.md) for report interpretation, artifact inspection, CI artifact retrieval, reproduction commands, and a failure-triage checklist. Use [Test plan](docs/test-plan.md) for scope and execution criteria, [Test case list](docs/test-case-list.md) for the 45 logical scenarios, and [Traceability matrix](docs/traceability-matrix.md) to follow each requirement to its automated tests. [Defect reports and controlled examples](docs/defect-reports/README.md), [Debugging findings](docs/debugging-findings.md), and [Test execution report](docs/test-execution-report.md) preserve observed issues, diagnoses, and actual run results.

## Authentication and fixtures

`tests/auth.setup.ts` logs into SauceDemo using the environment variables and saves browser storage state to `playwright/.auth/user.json`. The Chromium, Firefox, and WebKit projects depend on the setup project and use that state by default.

`fixtures/index.ts` exports the extended Playwright `test` and `expect` objects and provides:

- `authenticatedPage`: the project's default page, which uses the generated SauceDemo state.
- `unauthenticatedPage`: a new browser context with empty cookies and local storage, while retaining the project's base URL and display settings.
- `apiContext`: an unauthenticated Restful Booker request context.
- `bookingCleanup`: a test-scoped owner that deletes and verifies booking records created by the current API test.
- `authenticatedUser`: an API username and token obtained through the shared API authentication helper.
- `authenticatedApiContext`: a Restful Booker request context with the token cookie configured.

Auth setup itself imports directly from `@playwright/test`; it must not depend on the generated storage state it creates.

## Page Object Model

Page-specific selectors and reusable UI interactions are in `pages/`:

- `LoginPage.ts`: login form, navigation, and login interaction.
- `InventoryPage.ts`: inventory list, product cards, product images, sorting, and add/remove actions.
- `CartPage.ts`: cart navigation, cart contents, item removal, and checkout navigation.
- `CheckoutPage.ts`: customer information, order overview, and completion-page interactions.
- `pages/helpers/productLocators.ts`: shared product-name and product-price selectors.

Assertions and scenario decisions remain in the test specifications. The Page Objects do not import Playwright's `expect` or contain test assertions.

## Test data

All reusable non-secret test inputs live in `test-data/`:

- `auth-data.ts`: demo-user credentials and login validation cases.
- `saucedemo-data.ts`: reusable SauceDemo product details and multi-product selection.
- `checkout-data.ts`: customer information, selected product, tax rate, and checkout validation scenarios.
- `booking-data.ts`: typed valid and intentionally invalid booking factories.

`fixtures/` is reserved for Playwright fixture setup, not static test datasets. The authoritative checkout data source is `test-data/checkout-data.ts`; there is no second checkout-data module under `fixtures/`.

## API test architecture

The API suite runs with two workers and uses `ApiClient` for Restful Booker operations. `utils/api-auth.ts` obtains API tokens through `ApiClient.createToken()` and validates successful token responses using `AuthTokenResponseSchema`.

`tests/helpers/booking.helper.ts` extracts and registers a returned booking ID before validating the complete booking-creation response. The test-scoped `bookingCleanup` fixture in `fixtures/index.ts` owns only the records created by that test, deletes them during teardown, and verifies that each record returns HTTP 404. Booking test data uses `randomUUID()` values so parallel test records are distinguishable. The API project is configured for two workers; there is no module-level booking tracker.

Zod schemas in `utils/schemas/booking.schema.ts` validate successful API responses at runtime. Invalid request payloads are kept in typed test-data factories and sent directly through Playwright's request context when they intentionally violate the normal `Booking` TypeScript type.

See [docs/api-testing.md](docs/api-testing.md) for API authentication, test-scoped cleanup, parallel execution, order-independence checks, configuration, and execution details.

## Visual regression

Visual tests run in Chromium only. The login visual test uses `unauthenticatedPage`; the inventory visual test uses the authenticated project page. Baselines are stored next to `tests/ui/visual.spec.ts` in `visual.spec.ts-snapshots/` and are platform-specific.

Do not update baselines automatically during ordinary test runs. Review the screenshots and update them only when the visual change is intentional. The `visual-baselines.yml` workflow produces Linux Chromium snapshots as an artifact for review.

## Postman

The Postman collection and environment export are in `postman/collections/` and `postman/environments/`. After installing Postman CLI, run the exported collection with `npm run postman:run`. Postman CLI execution is not currently part of the GitHub Actions workflow; see `postman/README.md`.

## Continuous integration

The full test workflow is `.github/workflows/playwright.yml`. Configure these GitHub repository secrets or variables and map them into the workflow:

| Name                 | Purpose                                |
| -------------------- | -------------------------------------- |
| `SAUCEDEMO_USERNAME` | SauceDemo setup login                  |
| `SAUCEDEMO_PASSWORD` | SauceDemo setup password               |
| `API_BASE_URL`       | Restful Booker base URL                |
| `API_USERNAME`       | Restful Booker authentication username |
| `API_PASSWORD`       | Restful Booker authentication password |
| `BASE_URL`           | Optional SauceDemo base URL override   |

The configuration falls back to `https://www.saucedemo.com` when `BASE_URL` is unset or empty. API configuration remains mandatory when API tests execute.

A local passing run does not establish CI status. Record CI as passing only after the GitHub Actions workflow completes successfully with the required secrets configured.

## Known limitations

- SauceDemo and Restful Booker are public practice services and may be unavailable or change behavior.
- Two Restful Booker negative creation cases are marked as expected failures because the service has accepted malformed payloads or not consistently returned the expected validation response. Review their results when the API behavior changes.
- The empty-cart scenario documents SauceDemo's observed zero-value checkout summary and does not submit an empty order.
- The UI suite does not currently test a reliable out-of-stock workflow because the practice application does not expose a dependable stock state.
- Passing tests demonstrate only the scenarios and environments exercised; they do not prove either application is defect-free.

## License

`package.json` currently declares the ISC license. The repository does not contain a `LICENSE` file, so confirm that ISC is the intended license and add the corresponding license file before publishing or redistributing the project.
