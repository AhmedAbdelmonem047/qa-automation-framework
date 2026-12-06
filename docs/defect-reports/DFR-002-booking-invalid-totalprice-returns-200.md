# DFR-002 — Invalid `totalprice` data type returns HTTP 200

| Field               | Value                                                                             |
| ------------------- | --------------------------------------------------------------------------------- |
| Defect ID           | DFR-002                                                                           |
| System              | Restful Booker public demo API                                                    |
| Component           | `POST /booking` request validation                                                |
| Status              | Observed; pending fresh reproduction / external maintainer triage                 |
| Proposed severity   | Medium — malformed field type receives a success status                           |
| Priority            | P2 (proposed)                                                                     |
| Test case           | [RB-API-007](../test-case-list.md#8-restful-booker--api)                          |
| Automation          | `tests/api/booking.spec.ts` — `Reject booking creation with an invalid data type` |
| Related requirement | REQ-API-003                                                                       |

## Summary

Submitting a booking creation request where `totalprice` is the string `not-a-number` produced HTTP 200 in the stored test evidence. The automated case expects HTTP 400 for a field whose type is invalid.

## Preconditions

- Restful Booker is reachable.
- The configured API base URL is available.

## Steps to reproduce

1. Create a normal booking payload using `createBookingData()`.
2. Set `totalprice` to the string `not-a-number`; the current factory is `createBookingWithInvalidTotalPrice()` in `test-data/booking-data.ts`.
3. Send the payload using `POST /booking`.
4. Inspect the HTTP status.

## Expected result

The service rejects the invalid field type with HTTP 400 (Bad Request), as asserted by RB-API-007.

## Actual result

The stored Allure result shows the assertion expected HTTP 400 but received HTTP 200 (success).

## Evidence

- Test source: `tests/api/booking.spec.ts`, invalid-data-type scenario; the assertion is `expect(response.status()).toBe(400)`.
- Payload factory: `test-data/booking-data.ts`, `createBookingWithInvalidTotalPrice()` sets `totalprice: "not-a-number"`.
- Stored Allure result: `allure-results/33976316-1cc3-4c09-94a8-b72b640024af-result.json` records `Expected: 400` and `Received: 200`.
- The test attempts to register any returned booking ID before the assertion so an unexpectedly created resource can be cleaned up.

The stored evidence confirms the HTTP status only. It does not include a response-body attachment or a follow-up GET proving what value, if any, was persisted. This report therefore states that the endpoint returned HTTP 200 for the malformed request; it does not overstate that the invalid value was stored unchanged.

## Impact

The endpoint reports success for a request containing a field with an invalid data type. Clients may interpret the response as an accepted booking operation even though the request violates the expected contract.

## Reproduction confidence and limitations

One stored execution is available in the reviewed project archive. A fresh run is needed to determine whether the behavior is stable. The public demo API may change or behave inconsistently over time.

## Automation handling

The scenario currently uses `test.fail(true, "Known API validation limitation")` and remains visible as an expected failure. After a future run returns HTTP 400 consistently, review the marker and remove it only after checking the response schema and cleanup path.

## Suggested follow-up

Validate the `totalprice` type at the API boundary and return a stable 4xx validation response when the request value is not numeric.
