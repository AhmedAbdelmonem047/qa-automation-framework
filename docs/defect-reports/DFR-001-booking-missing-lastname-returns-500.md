# DFR-001 — Missing required booking last name returns HTTP 500

| Field               | Value                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------- |
| Defect ID           | DFR-001                                                                                  |
| System              | Restful Booker public demo API                                                           |
| Component           | `POST /booking` request validation                                                       |
| Status              | Observed; pending fresh reproduction / external maintainer triage                        |
| Proposed severity   | Medium — invalid client input results in a server-error response                         |
| Priority            | P2 (proposed)                                                                            |
| Test case           | [RB-API-006](../test-case-list.md#8-restful-booker--api)                                 |
| Automation          | `tests/api/booking.spec.ts` — `Reject booking creation when a required field is missing` |
| Related requirement | REQ-API-003                                                                              |

## Summary

Submitting a booking creation request without the required `lastname` field produced HTTP 500 in the stored test evidence. The automated case expects HTTP 400 for a client payload that omits a required field.

## Preconditions

- Restful Booker is reachable.
- A valid booking payload can be created from `createBookingData()`.
- The request uses the configured `API_BASE_URL`.

## Steps to reproduce

1. Create a normal booking payload using `createBookingData()`.
2. Remove the `lastname` field; the current helper is `createBookingMissingLastName()` in `test-data/booking-data.ts`.
3. Send the payload using `POST /booking`.
4. Inspect the HTTP status.

## Expected result

The service rejects the malformed client request with HTTP 400 (Bad Request), as asserted by RB-API-006.

## Actual result

The stored Allure result shows the assertion expected HTTP 400 but received HTTP 500.

## Evidence

- Test source: `tests/api/booking.spec.ts`, missing-required-field scenario; the assertion is `expect(response.status()).toBe(400)`.
- Payload factory: `test-data/booking-data.ts`, `createBookingMissingLastName()` removes `lastname` while retaining the other fields from a valid test payload.
- Stored Allure result: `allure-results/2bbfaadc-f44d-4ed4-be45-fee4989a22e2-result.json` records `Expected: 400` and `Received: 500`.
- The test registers any returned booking ID before the assertion so an unexpectedly created resource can be cleaned up.

The captured Allure assertion contains the status mismatch but no response-body attachment. The report therefore does not make a claim about the exact server exception or response body.

## Impact

A client validation error is surfaced as a server error. This makes invalid-input handling less predictable and may conceal a server-side exception behind a generic status response.

## Reproduction confidence and limitations

One stored execution is available in the reviewed project archive. The report does not claim a measured failure rate or a confirmed root cause. The API is a shared public practice service and may change independently of this repository.

## Automation handling

The scenario currently uses `test.fail(true, "Known API validation limitation")` so the known mismatch is explicitly classified as an expected failure. Re-run it after service changes. If it returns HTTP 400, review the expected-failure marker and remove it only after the response contract and cleanup behavior are verified.

## Suggested follow-up

Validate the request schema before processing the booking and return a stable 4xx response for missing required fields. This is a suggested expected behavior, not a claim about the service's internal implementation.
