# Test tagging

This project uses Playwright test tags to select focused test runs. Tags are assigned through the Playwright `tag` option, either on an individual test or on a `test.describe` group. Tags on a group are inherited by its tests.

## Tag definitions

| Tag           | Meaning                                                          | Applied to                                                                                                                              |
| ------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `@smoke`      | Critical checks that give quick confidence in core functionality | Successful login, inventory visibility, add product to cart, successful single-product purchase, API health check, and booking creation |
| `@regression` | Broader functional coverage                                      | All functional UI and API test cases; includes the smoke tests                                                                          |
| `@api`        | Restful Booker API coverage                                      | Every test in `tests/api/booking.spec.ts`                                                                                               |

Every API test is also tagged `@regression`. The health check and successful booking creation additionally carry `@smoke`. UI smoke tests are also part of regression.
The API project is configured for two workers. API tests that create records use the test-scoped `bookingCleanup` fixture; see [API testing](api-testing.md) for cleanup and parallel/order-independence verification.

The authentication setup test in `tests/auth.setup.ts` is intentionally not tagged. Playwright runs the complete test set from required project dependencies even when the primary tests are filtered with `--grep`, so the setup project still creates `playwright/.auth/user.json` for the selected UI tests.

## Commands

| Command                   | What it runs                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `npm test`                | Full API and browser test suite                                                         |
| `npm run test:smoke`      | Tests tagged `@smoke` across the configured API, Chromium, Firefox, and WebKit projects |
| `npm run test:regression` | Tests tagged `@regression` across the configured API and browser projects               |
| `npm run test:api`        | Tests tagged `@api` in the API project only                                             |
| `npm run test:ui`         | UI and checkout test files, excluding the API test directory                            |

## Inspect the selected tests without running them

```bash
npx playwright test --list --grep "@smoke"
npx playwright test --list --grep "@regression"
npx playwright test --list --project=api --grep "@api"
```

## Run tagged suites

```bash
npm run test:smoke
npm run test:regression
npm run test:api
```

`@regression` intentionally includes the smoke tests rather than representing a disjoint category. This allows the regression command to act as the broader suite while the smoke command runs only its smaller critical subset.
