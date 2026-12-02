# API Testing

This document describes the Restful Booker API test implementation and its relationship with the shared Playwright fixtures, API client, test data, and Zod schemas.

## 1. Scope

The API suite targets Restful Booker independently of the SauceDemo UI suite. It covers:

- Health check.
- Booking creation and retrieval.
- Authenticated booking update and deletion.
- Negative booking creation, update, and deletion scenarios.
- Cleanup of bookings created during tests.

The API tests do not depend on SauceDemo browser authentication or UI test data.

## 2. Configuration

The root `.env` file must provide:

```dotenv
API_BASE_URL=https://restful-booker.herokuapp.com
API_USERNAME=your_api_username
API_PASSWORD=your_api_password
```

`API_BASE_URL` is required by the API fixtures. `API_USERNAME` and `API_PASSWORD` are required only for authenticated operations and for cleanup when a test has created bookings that must be deleted.

Do not commit `.env`, credentials, or API tokens. Use `.env.example` as the placeholder template and GitHub Actions secrets in CI.

## 3. API fixtures and authentication

`fixtures/index.ts` exports the extended Playwright test object and provides three API fixtures:

| Fixture                   | Responsibility                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------- |
| `apiContext`              | Creates an unauthenticated request context using `API_BASE_URL` and an `Accept: application/json` header. |
| `authenticatedUser`       | Reads API credentials, obtains a token through `createApiToken()`, and returns the username and token.    |
| `authenticatedApiContext` | Creates a separate request context with the Restful Booker token cookie.                                  |

`utils/api-auth.ts` contains the shared authentication logic:

1. `getApiBaseUrl()` validates and returns `API_BASE_URL`.
2. `createApiToken()` calls `ApiClient.createToken()`.
3. Successful authentication responses are validated by `AuthTokenResponseSchema`.
4. A failed HTTP response or invalid token response produces an explicit error.

The API authentication implementation is shared by the Playwright fixture and the booking cleanup flow. This avoids maintaining a second direct `/auth` implementation.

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

- `createBookingData()` returns a valid booking and accepts partial overrides.
- `createBookingMissingLastName()` creates a payload missing the required last name.
- `createBookingWithInvalidTotalPrice()` creates a payload whose `totalprice` has an invalid string type.

`tests/helpers/booking.helper.ts` contains `createBooking()` and `getBookingId()`. It validates the response from successful booking creation with `CreateBookingResponseSchema` before returning the response data.

Malformed payload tests use Playwright's request context directly because the normal `Booking` type correctly prevents invalid request values from being passed through the typed `ApiClient.createBooking()` method.

## 6. Runtime response validation

Zod validates actual API response JSON at runtime. TypeScript types alone do not validate a server response.

| Schema                        | Purpose                                                   |
| ----------------------------- | --------------------------------------------------------- |
| `BookingSchema`               | Validates an individual booking response.                 |
| `CreateBookingResponseSchema` | Validates a booking-creation response and its booking ID. |
| `AuthTokenResponseSchema`     | Validates a successful API authentication response.       |

Successful booking creation is parsed in the booking helper. Booking retrieval and update responses are parsed in the API spec. Authentication is parsed in `utils/api-auth.ts`.

## 7. Booking cleanup

The API spec tracks each booking ID created by the current test. An `afterEach` hook:

1. Exits immediately when the test did not create a booking.
2. Obtains an API token only when cleanup is required.
3. Creates an authenticated request context for cleanup.
4. Deletes each unique tracked booking ID.
5. Verifies that a deleted booking returns HTTP 404 on retrieval.
6. Reports cleanup failures through a Playwright assertion.
7. Disposes the temporary authenticated request context.

The API project is configured with one worker because the booking ID tracker is a module-level variable scoped to the API spec. If API tests are later parallelized, replace this tracker with an isolated test-scoped cleanup fixture before increasing the worker count.

When a test explicitly deletes a booking, its ID is removed from the cleanup list only after the DELETE and verification GET both succeed.

## 8. Known negative-test behavior

The missing-required-field and invalid-data-type creation tests are annotated with `test.fail(true)` because the practice API has not consistently returned the expected HTTP 400 response for those malformed payloads.

The annotation documents a known service limitation; it does not establish that the API behaved correctly. Review the actual response and remove the annotation if the service begins enforcing the expected validation behavior.

If an invalid creation request is unexpectedly accepted, the test attempts to extract and register the returned booking ID so that cleanup can delete it.

## 9. Running API tests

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

The API project uses Playwright's API request contexts and does not launch a browser.

## 10. CI configuration

Configure these GitHub Actions secrets or variables:

- `API_BASE_URL`
- `API_USERNAME`
- `API_PASSWORD`

The `.github/workflows/playwright.yml` workflow maps them into the test job environment. The local `.env` file is not copied to GitHub Actions.

Record CI as passing only after the workflow completes successfully with the required variables configured.
