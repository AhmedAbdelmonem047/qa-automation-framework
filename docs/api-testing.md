# API Testing

This document describes the Restful Booker API test implementation and its relationship with the shared Playwright fixtures, API client, test data, and Zod schemas.

## 1. Scope

The API suite targets Restful Booker independently of the SauceDemo UI suite. It covers:

- Health check.
- Booking creation and retrieval.
- Authenticated booking update and deletion.
- Negative booking creation, update, and deletion scenarios.
- Cleanup of bookings created during tests.
- Parallel execution with test-scoped resource ownership.

The API tests do not depend on SauceDemo browser authentication or UI test data.

## 2. Configuration

The root `.env` file must provide:

```dotenv
API_BASE_URL=https://restful-booker.herokuapp.com
API_USERNAME=your_api_username
API_PASSWORD=your_api_password
```

`API_BASE_URL` is required by the API fixtures. `API_USERNAME` and `API_PASSWORD` are required for authenticated operations and for cleanup when a test has created bookings that must be deleted.

Do not commit `.env`, credentials, or API tokens. Use `.env.example` as the placeholder template and GitHub Actions secrets in CI.

## 3. API fixtures and authentication

`fixtures/index.ts` exports the extended Playwright test object and provides these API fixtures:

| Fixture                   | Responsibility                                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `apiContext`              | Test-scoped unauthenticated Restful Booker request context.                                                          |
| `authenticatedUser`       | Obtains and validates an API token for the current test.                                                             |
| `authenticatedApiContext` | Test-scoped request context with the token cookie configured.                                                        |
| `bookingCleanup`          | Test-scoped owner of the booking IDs created by the current test; deletes and verifies them during fixture teardown. |

`utils/api-auth.ts` contains the shared authentication logic:

1. `getApiBaseUrl()` validates and returns `API_BASE_URL`.
2. `createApiToken()` calls `ApiClient.createToken()`.
3. Successful authentication responses are validated by `AuthTokenResponseSchema`.
4. A failed HTTP response or invalid token response produces an explicit error.

The cleanup fixture uses the same authentication helper rather than maintaining a second direct `/auth` implementation.

## 4. API client

`utils/api-client.ts` centralizes the Restful Booker operations:

- `healthCheck()`
- `getBookingIds()`
- `createBooking()`
- `getBooking()`
- `createToken()`
- `updateBooking()`
- `partialUpdateBooking()`
- `deleteBooking()`

The API client contains request methods and request types. It does not contain test assertions or test-specific cleanup logic.

## 5. Test data and helpers

Reusable API payloads are maintained in `test-data/booking-data.ts`:

- `createBookingData()` returns a valid booking and accepts partial overrides. Each call generates a short unique suffix with `randomUUID()` for the first name, last name, and additional-needs fields.
- `createBookingMissingLastName()` creates a payload missing the required last name.
- `createBookingWithInvalidTotalPrice()` creates a payload whose `totalprice` has an invalid string type.

`tests/helpers/booking.helper.ts` contains:

- `extractCreatedBookingId()`: extracts a valid numeric booking ID from an untrusted response body without validating the rest of the body.
- `trackCreatedBookingId()`: reads a malformed-create response and registers any returned booking ID.
- `createBooking()`: reads the raw response, registers its ID immediately, then checks the HTTP status and validates the complete response with `CreateBookingResponseSchema`.
- `getBookingId()`: returns the validated booking ID.

The ordering in `createBooking()` is intentional. If the API creates a booking but the rest of the response is malformed, the ID has already been passed to `bookingCleanup.track()` before Zod parsing can throw.

Malformed payload tests use Playwright's request context directly because the normal `Booking` type correctly prevents invalid request values from being passed through `ApiClient.createBooking()`. They call `trackCreatedBookingId()` before asserting the expected validation status, so an unexpectedly accepted malformed request is also eligible for cleanup.

## 6. Runtime response validation

Zod validates actual API response JSON at runtime. TypeScript types alone do not validate a server response.

| Schema                        | Purpose                                                   |
| ----------------------------- | --------------------------------------------------------- |
| `BookingSchema`               | Validates an individual booking response.                 |
| `CreateBookingResponseSchema` | Validates a booking-creation response and its booking ID. |
| `AuthTokenResponseSchema`     | Validates a successful API authentication response.       |

Successful booking creation is parsed in the booking helper. Booking retrieval and update responses are parsed in the API spec. Authentication is parsed in `utils/api-auth.ts`.

## 7. Booking cleanup and parallel ownership

The `bookingCleanup` fixture is test-scoped. Each test receives its own `Set<number>` through the fixture's `track()` and `forget()` methods. No module-level booking-ID array is shared between tests.

The fixture teardown:

1. Does nothing when the current test did not register a booking ID.
2. Obtains an API token only when cleanup is required.
3. Creates a temporary authenticated request context.
4. Deletes each booking ID registered by the current test.
5. Verifies each record is gone by checking that `GET /booking/:id` returns HTTP 404.
6. Collects cleanup failures and reports them as a fixture teardown error.
7. Disposes the temporary authenticated request context.

A DELETE response of HTTP 201 is the normal expected result. HTTP 404 is tolerated as an already-absent record, but the follow-up GET must still return HTTP 404. Other DELETE statuses or a record that remains retrievable are reported as cleanup failures.

When a test explicitly deletes a booking, it calls `bookingCleanup.forget(id)` only after the DELETE assertion and verification GET have both succeeded. If either step fails, the fixture retains ownership and attempts cleanup during teardown.

The API project uses two workers in `playwright.config.ts`. Each worker runs tests with independent test-scoped fixture instances and independent booking-ID sets. The tests must not read or modify records created by other tests.

## 8. Known negative-test behavior

The missing-required-field and invalid-data-type creation tests are annotated with `test.fail(true)` because the practice API has previously accepted malformed payloads or failed to return the expected HTTP 400 response consistently.

The annotation documents the known service limitation; it does not establish that the API behaved correctly. Review actual results and remove the annotation if the service begins enforcing the expected validation behavior.

If an invalid creation request is unexpectedly accepted and returns a valid booking ID, the test registers that ID for cleanup before checking the expected HTTP 400 response.

## 9. Parallel and order-independence verification

Run the API suite with the configured two-worker project:

```bash
npx playwright test --project=api --workers=2 --retries=0
```

Compare with a one-worker baseline:

```bash
npx playwright test --project=api --workers=1 --retries=0
```

Repeat the two-worker run to stress independent record creation and cleanup:

```bash
npx playwright test --project=api --workers=2 --repeat-each=5 --retries=0
```

The one-worker and two-worker runs should exercise the same test scenarios. A pass with one worker but a failure with two workers is a signal to investigate shared state, resource collisions, API throttling, or cleanup races. Do not classify external API outages or DNS failures as test-order defects.

A static review of the current API spec confirms that it does not use `test.describe.serial`, does not share booking IDs through module-level variables, and creates a new record within each test that needs one. Runtime order-independence is considered verified only after the one-worker and repeated two-worker runs complete successfully and cleanup assertions pass. Record the commands, date, worker count, repeat count, and actual Playwright summary in `docs/test-execution-report.md`.

## 10. Running API tests

Install dependencies and configure `.env`, then run:

```bash
npm run test:api
```

Or use Playwright directly:

```bash
npx playwright test --project=api
npx playwright test tests/api/booking.spec.ts --project=api
npx tsc --noEmit
```

The API project uses Playwright request contexts and does not launch a browser.

## 11. CI configuration

Configure these GitHub Actions secrets or variables:

- `API_BASE_URL`
- `API_USERNAME`
- `API_PASSWORD`

The `.github/workflows/playwright.yml` workflow maps them into the test job environment. The local `.env` file is not copied to GitHub Actions.

Record CI as passing only after the GitHub Actions workflow completes successfully with the required secrets configured.
