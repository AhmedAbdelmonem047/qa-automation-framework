# QA Automation Framework

A portfolio test-automation project built with **Playwright, TypeScript, and the Page Object Model (POM)**.

The project contains two complementary automation suites that target separate practice applications:

- **SauceDemo:** UI automation covering authentication, inventory, shopping-cart operations, and checkout.
- **Restful Booker:** REST API automation covering booking operations, authentication, negative scenarios, runtime response validation, and test-data cleanup.

The UI and API suites are intentionally independent. They do not share application data and are not presented as a hybrid UI/API workflow.

> SauceDemo and Restful Booker are public practice services and are not owned by this project. Their availability and behavior may change. Recorded test results describe specific runs; they do not guarantee future availability or prove that either application is defect-free.

## Project Status

### Implemented UI automation

- TypeScript Playwright project with Chromium, Firefox, and WebKit browser projects.
- Page Object Model classes for login, inventory, cart, and checkout pages.
- Authentication tests, including negative cases and browser-context session isolation.
- Inventory visibility, product information, and sorting tests.
- Shopping-cart add/remove, contents, badge, empty-state, and navigation-persistence tests.
- End-to-end product selection, cart, and checkout exercises.
- Checkout success, order-summary, required-field validation, and completion checks.
- Network response interception tests for successful and failed product-image responses.
- Centralized typed checkout test data.
- Playwright HTML test reporting.

### Implemented API automation

- REST API tests for Restful Booker using Playwright's API request context.
- Dedicated API project, separate from the Chromium, Firefox, and WebKit projects.
- Custom Playwright fixtures for unauthenticated API contexts, authentication, and authenticated API contexts.
- Centralized API operations through `ApiClient`.
- Booking creation, retrieval, authenticated update, and deletion.
- Negative scenarios for missing required fields, invalid data types, and unauthorized requests.
- Runtime response validation using Zod schemas.
- Reusable booking creation, booking data factories, and booking-ID helpers.
- Per-test booking tracking and automatic cleanup.
- Environment-based API URL and authentication credentials.

### Shared setup and test data

- `fixtures/` contains custom Playwright fixtures and reusable booking data factories.
- `test-data/checkout-data.ts` contains typed checkout customer data and validation scenarios.
- `tests/auth.setup.ts` authenticates with SauceDemo, creates the authentication-state directory when needed, and saves the browser state to `playwright/.auth/user.json`.
- Browser projects depend on the setup project and load the generated authentication state. API tests run independently and do not require a browser session.

### Postman

Postman collection and environment exports are maintained in the `postman/` directory. Newman execution is not currently part of the automated Playwright workflow.

### Latest full-suite verification

The latest recorded full run, on **November 30, 2026**, reported **118 passed**. The run included the setup project, the dedicated API project, and all three browser projects. See [Test Execution Results](#test-execution-results) for the breakdown and the expected-failure note for two API validation scenarios.

### Planned extensions

- Newman execution for the exported Postman collection.
- Additional API scenarios and broader response validation where useful.
- Expanded reporting and test observability.

Planned items are not part of the current automated coverage.

## Tested Applications

| Application                                            | Type                      | Current status                                                         |
| ------------------------------------------------------ | ------------------------- | ---------------------------------------------------------------------- |
| [SauceDemo](https://www.saucedemo.com)                 | E-commerce web UI         | UI automation implemented                                              |
| [Restful Booker](https://restful-booker.herokuapp.com) | REST API practice service | API automation implemented; included in the November 30 full-suite run |

The two applications are separate test targets. SauceDemo is used for browser-based UI workflows; Restful Booker is used for direct API testing.

## Test Coverage

### Authentication — `tests/ui/auth.spec.ts`

- Successful login with valid credentials.
- Login rejection for a locked-out user.
- Successful login with the performance-glitch user.
- Invalid username.
- Invalid password.
- Invalid username and password.
- Empty username.
- Empty password.
- Empty username and password.
- Separate browser contexts do not share authenticated sessions.

### Inventory — `tests/ui/inventory.spec.ts`

- Inventory list visibility.
- Exactly six products are displayed.
- Every product has a non-empty name and price.
- Price sorting: low to high.
- Price sorting: high to low.
- Product-name sorting: A–Z.
- Product-name sorting: Z–A.
- Product names remain associated with their correct prices after sorting.

### Shopping Cart — `tests/ui/cart.spec.ts`

- Cart is initially empty.
- Add a selected product from the inventory.
- Remove a product from the inventory.
- Cart displays the correct products and prices.
- Cart badge count updates when multiple products are added.
- Remove a selected product from the cart page.
- Cart becomes empty after all products are removed.
- Cart contents persist after returning to the inventory page.

### Checkout — `tests/ui/checkout.spec.ts`

- Complete a valid purchase from inventory through checkout confirmation.
- Verify the selected product and order overview.
- Verify subtotal, tax, and final total.
- Verify the order-completion header and confirmation message.
- Reject checkout when the first name is missing.
- Reject checkout when the last name is missing.
- Reject checkout when the postal code is missing.

### End-to-End Checkout Exercises — `tests/checkout/product-checkout.spec.ts`

- Add multiple products and verify exact cart product names, prices, and badge count.
- Remove a selected product and verify the remaining product, price, and cart count.
- Navigate back to inventory and confirm that the remaining cart state persists.
- Validate checkout rejection when first name, last name, or postal code is missing.
- Complete a purchase and verify checkout product names/prices, item subtotal, tax, total, arithmetic consistency, and final confirmation.
- Verify and document empty-cart checkout behavior as an application-behavior investigation, not as a desired business rule. The test checks the zero-value summary and stops before order submission.
- Record unavailable-product testing as N/A because the practice application does not expose a reliable out-of-stock or availability state.

### Network Mocking — `tests/ui/network-mocking.spec.ts`

- Successfully load a product image using a mocked network response.
- Handle a failed product-image response.

### REST API — `tests/api/booking.spec.ts`

- API health check.
- Create a booking and validate the returned booking data and identifier.
- Retrieve a booking by ID.
- Update a booking with authentication and verify the persisted result.
- Delete a booking with authentication and verify that it no longer exists.
- Attempt booking creation with a missing required field.
- Attempt booking creation with an invalid data type.
- Reject booking updates without authentication.
- Reject booking deletion with an invalid token.
- Validate authentication, booking, and booking-creation responses with Zod.
- Track test-created booking IDs and clean them up after each test.

**Known API validation limitations:** The missing-field and invalid-data tests use Playwright's expected-failure annotation to document observed validation weaknesses in the practice API. They are not evidence that the API correctly rejects those requests. The latest full run treated these two expected failures as expected outcomes; review the annotations if the service behavior changes.

## Test Execution Results

### Full-suite run — November 30, 2026

The latest supplied full-suite execution ran **118 tests** across the setup, API, Chromium, Firefox, and WebKit projects. Playwright's final summary reported **118 passed**.

| Project   | Executions | Result                                                                                 |
| --------- | ---------: | -------------------------------------------------------------------------------------- |
| Setup     |          1 | Passed                                                                                 |
| API       |          9 | Passed in Playwright's final summary; includes 2 expected-failure validation scenarios |
| Chromium  |         36 | Passed                                                                                 |
| Firefox   |         36 | Passed                                                                                 |
| WebKit    |         36 | Passed                                                                                 |
| **Total** |    **118** | **118 passed**                                                                         |

The two API validation scenarios are deliberately annotated with `test.fail(true, ...)` because the practice API's validation behavior is a known limitation. Their expected-failure status should not be interpreted as proof that the API correctly rejects invalid payloads.

### Historical three-browser baseline — November 18, 2026

The earlier recorded regression run covered 30 distinct UI test cases across Chromium, Firefox, and WebKit:

| Item                | Result |
| ------------------- | -----: |
| Distinct test cases |     30 |
| Total executions    |     90 |
| Passed              |     90 |
| Failed              |      0 |
| Pass rate           |   100% |

This historical run is retained as a separate baseline and is not combined with the November 30 full-suite result.

See [`docs/test-execution-report.md`](docs/test-execution-report.md) for UI regression details and cross-browser findings. See [`docs/api-testing.md`](docs/api-testing.md) for API setup, execution, and validation notes.

## Repository Structure

The main project files are organized as follows. Some generated files and local-only files (such as `.env`, authentication state, test results, and reports) are intentionally excluded.

```text
qa-automation-framework/
├── .github/
│   └── workflows/              # GitHub Actions workflow(s)
├── docs/
│   ├── api-testing.md
│   ├── test-plan.md
│   └── test-execution-report.md
├── fixtures/
│   ├── index.ts                # Custom Playwright fixtures
│   └── booking-data.ts         # Booking data types and factories
├── pages/
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── postman/
│   ├── README.md
│   ├── collections/
│   └── environment/
├── test-data/
│   └── checkout-data.ts
├── tests/
│   ├── auth.setup.ts
│   ├── api/
│   │   └── booking.spec.ts
│   ├── checkout/
│   │   └── product-checkout.spec.ts
│   ├── helpers/
│   │   └── booking.helper.ts
│   └── ui/
│       ├── auth.spec.ts
│       ├── inventory.spec.ts
│       ├── cart.spec.ts
│       ├── checkout.spec.ts
│       └── network-mocking.spec.ts
├── utils/
│   ├── api-client.ts
│   └── schemas/
│       └── booking.schema.ts
├── .env.example
├── .gitignore
├── playwright.config.ts
├── package.json
├── package-lock.json
└── README.md
```

The local `.env` file and generated `playwright/.auth/user.json` file are intentionally excluded from the repository.

## Prerequisites

1. **Node.js** — use a version supported by the Playwright version installed in `package-lock.json`.
2. **npm** — included with Node.js.
3. **Git** — to clone the repository and manage changes.
4. **Visual Studio Code** or another TypeScript editor (recommended).

Internet access is required to install dependencies and browsers and to reach SauceDemo and Restful Booker.

## Installation and Environment Setup

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd qa-automation-framework
```

Replace `<YOUR_GITHUB_REPOSITORY_URL>` with the repository's actual URL.

### 2. Install dependencies from the lockfile

```bash
npm ci
```

`npm ci` performs a clean dependency installation using the exact dependency versions recorded in `package-lock.json`.

### 3. Install the Playwright browsers

```bash
npx playwright install chromium firefox webkit
```

On Linux machines or CI runners, install browser system dependencies as well:

```bash
npx playwright install --with-deps chromium firefox webkit
```

### 4. Create your local environment file

Copy `.env.example` to `.env` in the project root.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

### 5. Configure environment variables

Update `.env` with your local values:

```env
# SauceDemo
BASE_URL=https://www.saucedemo.com
SAUCEDEMO_USERNAME=your_saucedemo_username
SAUCEDEMO_PASSWORD=your_saucedemo_password

# Restful Booker API
API_BASE_URL=https://restful-booker.herokuapp.com
API_USERNAME=your_api_username
API_PASSWORD=your_api_password
```

`BASE_URL` defaults to `https://www.saucedemo.com` in the Playwright configuration, but it can be overridden through the environment. The SauceDemo credentials are read by `tests/auth.setup.ts`. The API URL and credentials are read by the API fixtures.

Do not commit `.env`, real credentials, or generated authentication state. The `.env.example` file should contain only placeholders and non-secret defaults.

### 6. Authentication state

The Playwright `setup` project runs `tests/auth.setup.ts` before the browser projects. It logs in to SauceDemo, creates the `playwright/.auth/` directory if it does not exist, and saves the storage state to:

```text
playwright/.auth/user.json
```

The Chromium, Firefox, and WebKit projects load this state. The file is generated locally; it should not be committed or copied from another machine. API tests run in their own project and do not depend on SauceDemo browser authentication.

## Clean-Environment Verification

To verify the project from a fresh checkout, follow the clone, `.env` setup, `npm ci`, and Playwright browser installation steps above, then run:

```bash
npx playwright test --list
npx playwright test
```

The first command confirms that Playwright discovers the configured tests. The second runs the setup, API, Chromium, Firefox, and WebKit projects. The authentication state is generated by the setup project during execution; it does not need to exist in the clone beforehand.

## Running the Tests

Run the complete suite:

```bash
npx playwright test
```

Run only the API project:

```bash
npx playwright test --project=api
```

Run a browser project:

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

Run the setup project by itself to generate SauceDemo authentication state:

```bash
npx playwright test --project=setup
```

Run the UI test directory:

```bash
npx playwright test tests/ui
```

Run the end-to-end checkout exercise spec:

```bash
npx playwright test tests/checkout/product-checkout.spec.ts
```

Run an individual UI suite:

```bash
# Authentication
npx playwright test tests/ui/auth.spec.ts

# Inventory
npx playwright test tests/ui/inventory.spec.ts

# Shopping cart
npx playwright test tests/ui/cart.spec.ts

# Checkout
npx playwright test tests/ui/checkout.spec.ts

# Network mocking
npx playwright test tests/ui/network-mocking.spec.ts
```

Run the API spec directly (it is assigned to the dedicated API project):

```bash
npx playwright test tests/api/booking.spec.ts --project=api
```

Check TypeScript compilation:

```bash
npx tsc --noEmit
```

List discovered tests without executing them:

```bash
npx playwright test --list
```

Run tests with a visible browser window or in interactive UI mode:

```bash
npx playwright test --headed
npx playwright test --ui
```

The `api` project uses Playwright's API request context and is configured separately from the browser projects. It does not launch Chromium, Firefox, or WebKit.

## Viewing the Playwright Report

After a test run, open the HTML report with:

```bash
npx playwright show-report
```

If a trace was generated for a failed test, open it with:

```bash
npx playwright show-trace <PATH_TO_TRACE_ZIP>
```

Replace the placeholder with the actual trace path shown in the test output or report. Screenshots and traces are available according to the Playwright configuration and the artifacts produced for that run.

## Page Object Model

The UI tests keep page-specific locators and reusable UI interactions in the `pages/` directory:

- `LoginPage.ts` — login-page locators, navigation, and authentication interaction.
- `InventoryPage.ts` — inventory and product locators, product information, sorting, and add/remove-cart actions.
- `CartPage.ts` — cart navigation, cart contents, product removal, and checkout navigation.
- `CheckoutPage.ts` — customer information, order overview, and completion-page locators and interactions.

Assertions and test scenarios belong in the `tests/ui/` and `tests/checkout/` specifications. Page objects encapsulate UI-specific locators and interactions; they do not contain API requests or test assertions. The selector strategy prioritizes accessible user-facing locators (`getByRole()`, `getByLabel()`, `getByText()`, and `getByPlaceholder()`) where suitable, while retaining stable `data-test` and structural selectors for elements that do not have a useful semantic locator.

## API Test Architecture

The API suite uses custom Playwright fixtures in `fixtures/index.ts` to provide unauthenticated and authenticated API request contexts. `ApiClient` contains endpoint operations, booking helpers provide reusable API workflows such as booking creation and ID extraction, and Zod schemas provide runtime response validation. Test-specific scenarios, assertions, booking tracking, and cleanup remain in the API test suite.

Booking data factories are maintained in `fixtures/booking-data.ts`. Checkout customer data and validation scenarios are maintained separately in `test-data/checkout-data.ts`. The two test applications use separate data and do not share test records.

API environment configuration, authentication handling, response schemas, cleanup behavior, and CI requirements are documented in [`docs/api-testing.md`](docs/api-testing.md).

## Test Data and Isolation

Non-secret checkout inputs and validation scenarios are centralized in `test-data/checkout-data.ts`. Booking payloads are created through the reusable factories in `fixtures/booking-data.ts`.

Playwright's built-in `page` fixture provides an isolated browser context for each UI test by default. Browser projects load the authentication state generated by the setup project. Authentication tests cover invalid credentials and separate browser-context session isolation.

API tests use their own request contexts, create their own booking records, and track identifiers for cleanup. API test data is independent of SauceDemo UI test data.

## Postman Resources

Postman collection and environment exports, along with usage notes, are maintained in `postman/`. Newman execution is not currently configured as part of the automated test workflow.

## Test Documentation

- [`docs/test-plan.md`](docs/test-plan.md) — project objective, scope, exclusions, test types, environments, risks, and entry/exit criteria.
- [`docs/test-execution-report.md`](docs/test-execution-report.md) — recorded UI regression results, cross-browser findings, investigation details, and test improvements.
- [`docs/api-testing.md`](docs/api-testing.md) — API configuration, authentication, response validation, test-data management, cleanup, CI environment variables, and execution instructions.

## Continuous Integration

The GitHub Actions workflow must provide the same environment variables required by the local test run. Configure the following repository secrets or variables and map them explicitly into the workflow job or test step:

| Variable             | Purpose                                                      | Suggested GitHub setting          |
| -------------------- | ------------------------------------------------------------ | --------------------------------- |
| `SAUCEDEMO_USERNAME` | SauceDemo setup login                                        | Secret                            |
| `SAUCEDEMO_PASSWORD` | SauceDemo setup password                                     | Secret                            |
| `API_BASE_URL`       | Restful Booker API base URL                                  | Variable (or secret if preferred) |
| `API_USERNAME`       | Restful Booker authentication username                       | Secret                            |
| `API_PASSWORD`       | Restful Booker authentication password                       | Secret                            |
| `BASE_URL`           | SauceDemo base URL override; optional when using the default | Variable                          |

GitHub repository secrets and variables are not automatically exposed to a workflow. The workflow must map each required value into the test process environment. Do not commit `.env`, real credentials, or generated browser authentication state.

A successful local run does not establish that CI is passing. Record CI status only after the workflow has completed successfully with the required values configured.

## Known Limitations

- UI automation currently focuses on SauceDemo authentication, inventory, shopping-cart, checkout, and product-image network behavior.
- API automation targets Restful Booker; its test data is separate from SauceDemo.
- The missing-field and invalid-data API scenarios document known validation limitations and are marked as expected failures until the practice API behavior changes.
- Postman collection and environment exports are maintained in the repository, but Newman execution is not yet integrated into the automated workflow.
- SauceDemo and Restful Booker are public practice services and may change or become temporarily unavailable.
- The empty-cart scenario is covered as a behavior investigation; the test verifies the observed zero-item checkout summary without submitting an empty order.
- Unavailable-product testing is documented as N/A because the standard practice application does not expose a reliable stock/availability state.
- Passing tests demonstrate the tested scenarios under the recorded conditions; they do not prove that either application is defect-free.

## License

No license has been specified for this repository. Add a license file if and when one is selected.
