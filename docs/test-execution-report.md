# Test Execution Report

## 1. Overview

| Item                              | Details                                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Project                           | QA Automation Framework                                                                                                                                            |
| Application                       | SauceDemo                                                                                                                                                          |
| Framework                         | Playwright Test                                                                                                                                                    |
| Language                          | TypeScript                                                                                                                                                         |
| Test Areas                        | Authentication, Inventory, Shopping Cart, Checkout, Restful Booker API                                                                                             |
| Configured browser projects       | Chromium, Firefox, WebKit                                                                                                                                          |
| Latest previously reported UI run | 102 passed, 0 failed across Chromium and Firefox; per-browser split and date not supplied                                                                          |
| Historical Baseline Date          | November 18, 2026                                                                                                                                                  |
| D14 local verification            | December 4, 2026 — API runs, API stress run, focused WebKit check, type-check, and full-suite five-repeat stress run reported passing after the cleanup correction |

## 2. Previously Recorded Full Regression Run — November 18, 2026

The complete Playwright test suite was executed across all three configured browser projects.

| Item                  | Result |
| --------------------- | -----: |
| Total test executions |     90 |
| Passed                |     90 |
| Failed                |      0 |
| Pass rate             |   100% |
| Browser projects      |      3 |
| Distinct test cases   |     30 |

### Browser Results

| Browser   | Executions | Passed | Failed |
| --------- | ---------: | -----: | -----: |
| Chromium  |         30 |     30 |      0 |
| Firefox   |         30 |     30 |      0 |
| WebKit    |         30 |     30 |      0 |
| **Total** |     **90** | **90** |  **0** |

**Recorded baseline result: All 90 test executions passed.**

> Scope note: This run is dated November 18, 2026 and records 30 distinct tests. It predates the later end-to-end checkout exercises and shared product-locator refactor. It must not be used as evidence that those later changes passed.

## 3. Automated Test Coverage

### 3.1 Authentication

The authentication suite covers:

- Successful login with valid credentials.
- Login rejection for locked-out users.
- Successful login with the performance-glitch user.
- Invalid username.
- Invalid password.
- Invalid username and password.
- Empty username.
- Empty password.
- Empty username and password.
- Session isolation between separate browser contexts.

### 3.2 Inventory

The inventory suite covers:

- Inventory list visibility.
- Expected product count.
- Product names and prices.
- Price sorting from low to high.
- Price sorting from high to low.
- Product-name sorting from A to Z.
- Product-name sorting from Z to A.
- Product names and prices remaining correctly associated after sorting.

### 3.3 Shopping Cart

The shopping-cart suite covers:

- Initial empty cart state.
- Adding a product from inventory.
- Removing a product from inventory.
- Verifying cart contents and product prices.
- Cart badge updates when adding multiple products.
- Removing a selected product from the cart page.
- Empty cart state after removing all products.
- Cart persistence when navigating between inventory and cart pages.

### 3.4 Checkout

The checkout suite covers:

- Completing a valid purchase from inventory through confirmation.
- Verifying customer information submission.
- Verifying the order overview and selected product.
- Verifying subtotal, tax, and final total.
- Verifying the order-completion message.
- Rejecting checkout when the first name is missing.
- Rejecting checkout when the last name is missing.
- Rejecting checkout when the postal code is missing.

## 4. End-to-End Checkout Exercises and Refactoring

The end-to-end checkout exercises, negative scenarios, selector review, and shared product-locator refactor were previously reported complete. The latest previously reported UI verification recorded **102 tests passed and 0 failed** across the Chromium and Firefox suites. The individual result counts for each browser and the execution date were not supplied, so this report does not infer a per-browser split or date. This result predates the D14 API fixture and two-worker changes.

| Area                                             | Completed scope                                                                                                                                                                                                                 | Status / evidence                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Selector review                                  | Reviewed page-object selectors and preferred `getByRole()`, `getByLabel()`, `getByText()`, and `getByPlaceholder()` where suitable. Retained `data-test` and structural selectors where semantic locators were not appropriate. | Complete.                                                                                                  |
| End-to-end product selection, cart, and checkout | Added multi-product cart management, product removal, cart-persistence checks, and a complete checkout journey.                                                                                                                 | Complete; included in the reported passing verification.                                                   |
| Purchase assertions                              | Added exact product names/prices, cart counts, checkout summary, subtotal, tax, total, arithmetic consistency, and final confirmation assertions.                                                                               | Complete; included in the reported passing verification.                                                   |
| Negative checkout and unavailable products       | Added required-field negative tests and an empty-cart behavior investigation. Unavailable-product coverage is N/A because the practice application does not expose a reliable stock/availability state.                         | Supported scenarios included in the reported passing verification; unsupported scenario documented as N/A. |
| Cross-browser verification and locator refactor  | Removed duplicated product-locator definitions, ran the suites in Chromium and Firefox, reviewed the refactor, and committed the changes.                                                                                       | Complete; 102 passed, 0 failed across the two browser suites.                                              |

### Previously reported UI verification result

| Item                     |                  Result |
| ------------------------ | ----------------------: |
| Tests reported           |                     102 |
| Passed                   |                     102 |
| Failed                   |                       0 |
| Pass rate                |                    100% |
| Browser projects         |       Chromium, Firefox |
| Per-browser result split |            Not supplied |
| Execution date           |            Not supplied |
| Locator refactor         | Completed and committed |

The reported total is recorded as supplied. No 51/51 or other per-browser split is assumed. This earlier UI result is separate from the November 18 historical baseline of 90/90 executions across Chromium, Firefox, and WebKit. It also predates the D14 API parallel-execution changes and the December 4 full-suite repeated run documented in Section 8.

### Behavior and scope notes

- Cart tests verify product names and prices as well as item/badge counts, including after a removal and return from inventory.
- Checkout summary tests verify displayed subtotal, tax, and total, including arithmetic consistency.
- The empty-cart test documents the observed application behavior: checkout can advance to the order overview with no products and displays a zero-value summary. The test stops before submitting an empty order. This is recorded as a potential application behavior/defect for review, not as an intended business rule.
- Unavailable-product testing is N/A. The standard practice application does not expose a reliable out-of-stock or inventory-availability state, so no unsupported scenario was fabricated.

## 5. Test Findings and Investigations

### FIND-001: Performance-Glitch User – WebKit

**Test:** Successful login with performance_glitch_user

**Initial observation:**

- Login succeeded and navigation reached the inventory URL.
- The inventory list intermittently failed to become visible within the default 5-second assertion timeout.
- The behavior was observed during WebKit stress testing.

**Investigation:**
The performance-glitch user introduces additional application delays. The inventory page can take longer to become visible after login.

During selector refactoring, the original 15-second assertion timeout was inadvertently omitted.

**Resolution:**

Restored a test-specific 15-second visibility timeout:

```typescript
await expect(inventoryPage.productList).toBeVisible({
  timeout: 15000,
});
```

The test also verifies the Products heading and expected product count.

**Verification:**

- Initial WebKit stress run with the shorter timeout: 22 passed, 8 failed.
- After restoring the timeout: 30 consecutive executions passed.
- November 18 historical full regression: all 90 executions passed.

**Conclusion:** The observed failures were resolved by restoring the appropriate assertion timeout. No fixed waiting delays were introduced.

### FIND-002: Intermittent First-Name Input Retention – WebKit

**Test area:** Checkout form validation

**Initial observation:**

- Chromium and Firefox repeated executions passed.
- WebKit intermittently displayed the first-name validation message when the test expected the last-name or postal-code validation message.
- Diagnostic assertions identified instances where the first-name input remained empty after Playwright's `fill()` operation.

**Investigation:**

Added input-value assertions to verify that customer information was entered correctly before submitting the checkout form.

A targeted diagnostic execution using the original `fill()` approach produced:

- 35 passed.
- 5 failed.
- 40 total executions.

**Resolution:**

Changed non-empty first-name input to keyboard-based entry:

```typescript
await checkoutPage.firstNameInput.click();

await checkoutPage.firstNameInput.pressSequentially(
  scenario.customer.firstName,
);
```

Empty first-name scenarios continue to use `fill("")`.

Input-value assertions are retained for all three customer information fields.

**Verification:**

- The original project notes reported that targeted WebKit validation passed after the keyboard-entry change; the exact command and counts were not retained.
- Source review on December 4, 2026 found that `typeFirstName()` existed but was not called by the shared `fillFirstName()` and `fillCustomerInformation()` paths. The current D14 source now routes non-empty first-name input through `typeFirstName()`.
- On December 4, 2026, the user reported that the focused WebKit checkout verification command from the D14 verification instructions passed. The exact per-test counts were not supplied.

**Conclusion:** The documented workaround is wired into the current Page Object, and the user reported that the focused WebKit checkout verification passed on December 4, 2026. The underlying cause of the original WebKit behavior has not been established.

### FIND-003: Booking Cleanup Returns 403 During Full-Suite Repetition

**Test:** `tests/api/booking.spec.ts:52:5` — Create booking successfully

**Run:** December 4, 2026 — `npx playwright test --repeat-each=5`

**Observation:**

- The user reported one failed test result during the five-repeat full-suite run. The other verification commands listed in Section 8 completed successfully.
- The Playwright trace shows the booking creation request returned HTTP 200.
- The trace also shows the cleanup authentication request returned HTTP 200.
- Fixture teardown then failed with `Booking cleanup failed: Booking 5398: DELETE returned 403`.
- The booking-creation assertions themselves completed before the fixture teardown error. The reported failure is therefore in cleanup, not in the booking response assertions.
- The fixture source adds a separate failure message if its final `GET /booking/:id` verification does not return 404. The captured cleanup error contains only the DELETE 403 message, so the fixture logic indicates that the final GET check returned 404. The GET request itself is not present in the supplied network snapshot; this conclusion is inferred from the fixture's error aggregation, not directly observed as a trace network event.

**What is known:**

- `POST /booking` returned 200.
- `POST /auth` returned 200.
- Cleanup reported `DELETE /booking/5398` as 403.
- No separate final-GET verification failure was recorded by the fixture.

**What is not established:**

- The trace does not establish why the DELETE request was rejected. A successful authentication response alone does not prove that the token cookie was accepted by the DELETE request.
- The trace does not prove that the public API reset, concurrency, or a test-order interaction caused the response.
- The repeat index and aggregate passed/failed counts for the full-suite run were not supplied.

**Resolution:**

- Cleanup validation was changed to use the final resource state as its success criterion. A follow-up `GET /booking/:id` returning 404 now confirms that the booking is absent, even when DELETE returns an unexpected status.
- An unexpected DELETE response is retained as a diagnostic warning instead of automatically failing the test when the final GET confirms that the resource is gone.
- Cleanup still fails when GET returns 200, because the booking remains, or when the final state cannot be verified.
- The DELETE response status/body and authentication-cookie handling remain useful diagnostics for any future recurrence.

**Post-fix verification:** On December 4, 2026, the user reported that all previously listed D14 verification commands passed, including the full-suite stress run `npx playwright test --repeat-each=5`. No failure was reported in that post-fix run. Exact execution totals and per-test repetition counts were not supplied.

**Conclusion:** The test failure was a cleanup-classification issue: the fixture treated an unexpected DELETE status as a failure even when its final-state check indicated that the booking was absent. The revised cleanup behavior passed the user's subsequent verification. The underlying reason for the original DELETE 403 remains unconfirmed; it should not be attributed to an API reset, authentication defect, concurrency race, or test-order dependency without further evidence.

**Status:** Resolved at the test-fixture level; post-fix verification reported passing. The original DELETE 403's underlying cause remains unknown.

## 6. Test Automation Improvements

The following improvements were implemented during the project and regression investigation:

- Centralized page-specific locators and interactions using the Page Object Model.
- Preferred accessible role-based locators for interactive elements.
- Used dedicated `data-test` attributes for application elements where appropriate.
- Reused product-card locator helpers within page objects to avoid repeating product-card lookup logic.
- Removed duplicated product item/name/price locator definitions across the relevant page objects.
- Added exact accessible-name matching to avoid strict-mode violations.
- Centralized checkout test data in typed TypeScript fixtures.
- Added input-value assertions before checkout form submission.
- Used condition-based assertions instead of fixed waiting delays.
- Applied test-specific timeouts for intentionally slow application behavior.
- Investigated intermittent browser-specific failures through repeated execution.
- Used Playwright Trace Viewer to investigate failed executions.
- Preserved independent test sessions using Playwright browser-context isolation.

No arbitrary `waitForTimeout()` delays or retry-based workarounds were introduced.

## 7. Application Defects

No application defect has been confirmed through a separate defect-triage process. The two investigated WebKit issues were addressed through test automation changes; their underlying causes were not conclusively established.

The November 18 historical regression and the later Chromium/Firefox verification confirm that their respective tested scenarios passed; neither establishes that the application is free of defects. The empty-cart test observed that checkout can advance to an order overview with no products and a zero-value summary. This is recorded as a potential application behavior/defect for review; the test does not submit an empty order. Unavailable-product behavior remains N/A because the practice application does not expose a reliable stock state.

## 8. D14 Parallel Execution, Cleanup, and Order-Independence Review — December 4, 2026

### Implemented changes inspected

- Replaced the module-level booking ID array and `afterEach` cleanup hook with the test-scoped `bookingCleanup` fixture in `fixtures/index.ts`.
- The fixture keeps a separate `Set<number>` for each test, deletes only that test's records, and verifies the final resource state with `GET /booking/:id`.
- Updated `createBooking()` to extract and register a valid `bookingid` from the raw response before full Zod response validation.
- Added `trackCreatedBookingId()` for malformed-payload tests so any unexpectedly created record is registered before the expected HTTP 400 assertion.
- Updated `bookingCleanup.forget(id)` usage so an explicit delete relinquishes cleanup ownership only after the DELETE and follow-up GET assertions pass.
- Added `randomUUID()` suffixes to generated valid booking data.
- Configured the API project with two workers.
- Applied the documented WebKit first-name entry workaround in `CheckoutPage.ts`: non-empty first names use `pressSequentially()`, while an empty first name is still submitted using `fill("")` for the required-field negative case.

### Static and setup verification

The user reported that the following local Windows setup/verification steps completed successfully on December 4, 2026:

```powershell
npm ci
npx playwright install
npm run typecheck
```

The API suite was discoverable with 9 tests. Static source review found no module-level booking tracker or `test.describe.serial` use in the API spec. Each API test that creates a booking uses its own booking ID and the test-scoped cleanup fixture.

### Local runtime verification reported by the user

| Command / verification                                                      | Reported result                                        | Notes                                                                                                                          |
| --------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `npx playwright test --project=api --workers=1 --retries=0`                 | Passed                                                 | User reported successful completion; aggregate counts not supplied.                                                            |
| `npx playwright test --project=api --workers=2 --retries=0`                 | Passed                                                 | Confirms the API project ran with two workers; aggregate counts not supplied.                                                  |
| `npx playwright test --project=api --workers=2 --repeat-each=5 --retries=0` | Passed                                                 | Repeated two-worker API run completed successfully; aggregate counts not supplied.                                             |
| Focused WebKit checkout run from the verification instructions              | Passed                                                 | User reported all verification steps in the prior instructions passed. Exact per-test counts were not supplied.                |
| `npm run typecheck`                                                         | Passed                                                 | User-reported local result.                                                                                                    |
| `npx playwright test --repeat-each=5`                                       | Initially one failure; passed after cleanup correction | The first run exposed FIND-003. The user reported that the subsequent full-suite five-repeat stress run passed; details below. |

The older container-side two-worker attempt was blocked by DNS resolution (`EAI_AGAIN`) and an incomplete Linux Playwright installation. That environment-specific attempt is superseded for local runtime verification by the user's later successful Windows API runs above. It remains part of the execution history but is not treated as a product test failure.

### Full-suite repeat and cleanup finding

The user initially ran:

```powershell
npx playwright test --repeat-each=5
```

That first post-implementation run reported one failure in:

```text
 tests\api\booking.spec.ts:52:5
 Restful Booker API - Booking › Create booking successfully
```

The supplied Playwright trace showed:

| Request                        |                         Status |
| ------------------------------ | -----------------------------: |
| `POST /booking`                |                            200 |
| `POST /auth`                   |                            200 |
| Cleanup `DELETE /booking/5398` | 403, reported by fixture error |

The booking-creation assertions passed before fixture teardown. The test was marked failed because cleanup treated the unexpected DELETE status as a failure. The fixture error did not contain a separate final-GET verification failure; based on the fixture's error aggregation logic, the final GET appears to have returned 404, although that GET response was not present in the supplied network snapshot.

The trace did not establish why DELETE returned 403. A successful authentication response alone does not prove that the token cookie was accepted by the DELETE request. The report therefore does not attribute the original response to an API reset, authentication defect, concurrency race, or test-order dependency.

### Cleanup correction and post-fix stress verification

The cleanup fixture was updated to make the final resource state authoritative:

- If `GET /booking/:id` returns 404 after the cleanup attempt, the booking is considered absent and cleanup succeeds. An unexpected DELETE status is retained as a warning/diagnostic rather than failing the test by itself.
- If GET returns 200, cleanup fails because the booking still exists.
- If GET returns another status, cleanup is reported as unverified and includes the DELETE and GET outcomes.
- The DELETE response status/body and token-cookie handling remain diagnostic information for future investigation.

After this correction, the user reported that **all D14 verification steps passed, including the full-suite stress command `npx playwright test --repeat-each=5`**. The user also confirmed the previously listed one-worker API, two-worker API, two-worker repeated API, focused WebKit checkout, and TypeScript checks passed. Exact aggregate test counts, per-test repetition counts, and the number of executions in the final full-suite run were not supplied, so this report does not infer them.

### Order-independence assessment

The following evidence is now available:

- The API suite passed with one worker.
- The API suite passed with two workers.
- The API suite passed a five-repeat run with two workers and retries disabled.
- The complete suite passed the user's subsequent `--repeat-each=5` stress run after the cleanup correction.
- Static inspection found no explicit serial test group or module-level shared booking-ID tracker in the API suite.
- API-created bookings use test-scoped cleanup ownership and unique generated payload data.

**Assessment:** No execution-order or shared-booking failure was observed in the reported post-fix API parallel and full-suite stress runs. This provides runtime evidence that the current tests are independent under the tested worker configurations. It does not prove every possible permutation of test order, and no dedicated reverse-order/random-order run was reported.

### Current D14 verification status

| Area                                        | Implementation status                                                                                         | Latest runtime verification                                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Parallel API execution                      | Configured with two API workers                                                                               | Passed in the user's two-worker API run                                                                                     |
| API repeated execution                      | Test-scoped data and cleanup in place                                                                         | Five repeats with two workers passed, according to the user                                                                 |
| Unique booking data                         | Implemented with `randomUUID()`                                                                               | Exercised by the reported passing API runs; aggregate counts not supplied                                                   |
| Test-scoped booking ownership               | Implemented                                                                                                   | Exercised by the reported passing API runs and full-suite stress run                                                        |
| Register ID before full response validation | Implemented                                                                                                   | Static review and reported local API runs passed; malformed-response cleanup was not separately quantified                  |
| API cleanup                                 | Final resource state determines cleanup success; unexpected DELETE status is diagnostic when GET confirms 404 | The original cleanup false failure was corrected; subsequent full-suite stress run reported passing                         |
| Smoke/regression tags and scripts           | Implemented                                                                                                   | Existing script/config review; tag-selection counts were not supplied in the latest run                                     |
| Order independence                          | No explicit serial dependency or shared booking tracker found in static review                                | API parallel repeats and full-suite five-repeat stress run reported passing; no dedicated reverse/random-order run reported |
| WebKit first-name workaround                | Implemented in Page Object                                                                                    | Focused WebKit checkout verification reported passed                                                                        |

**Current D14 assessment:** Implementation and the user's reported post-fix runtime verification are complete for the tested configurations. Exact aggregate counts were not supplied. No dedicated reverse-order/random-order execution was reported, so the evidence supports practical independence under the tested parallel/repeat configurations rather than every possible test permutation.

## 9. Final Execution Status

| Area                                     | Implementation                            | Latest status                                                                                                     |
| ---------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Authentication                           | Complete                                  | Covered by historical regression and earlier UI verification                                                      |
| Inventory                                | Complete                                  | Covered by historical regression and earlier UI verification                                                      |
| Shopping Cart                            | Complete                                  | Covered by historical regression and end-to-end exercises                                                         |
| Checkout                                 | Complete                                  | Covered by historical regression, earlier UI verification, and focused WebKit checkout verification               |
| Negative Checkout                        | Complete                                  | Required-field scenarios included in earlier reported passing verification                                        |
| Selector review and locator refactor     | Complete                                  | Selector review and locator refactor completed                                                                    |
| Earlier Chromium/Firefox UI verification | Complete as previously reported           | 102 passed, 0 failed; per-browser split and date not supplied                                                     |
| Historical three-browser regression      | Complete as historical baseline           | 90/90 passed across Chromium, Firefox, and WebKit on November 18, 2026                                            |
| API one-worker run                       | Runtime verified                          | Passed, according to user; aggregate counts not supplied                                                          |
| API two-worker run                       | Runtime verified                          | Passed, according to user; aggregate counts not supplied                                                          |
| API two-worker repeated run              | Runtime verified                          | Five repeats passed, according to user; aggregate counts not supplied                                             |
| Focused WebKit checkout verification     | Runtime verified                          | Passed, according to user; exact counts not supplied                                                              |
| Full-suite five-repeat stress run        | Runtime verified after cleanup correction | `npx playwright test --repeat-each=5` reported passing by the user; exact aggregate counts not supplied           |
| D14 order-independence                   | Verified under tested configurations      | API parallel repeats and full-suite five-repeat stress run passed; no dedicated reverse/random-order run reported |

**Latest full-suite repeated-run status:** the user reported that `npx playwright test --repeat-each=5` passed after the cleanup correction. The earlier one-failure result is retained as historical evidence in FIND-003 and Section 8; it is not the latest status.

**Latest API-only repeated-run status:** `npx playwright test --project=api --workers=2 --repeat-each=5 --retries=0` passed, according to the user. Exact aggregate counts were not supplied.

**Historical baselines remain separate:** the earlier UI verification of 102 passed / 0 failed and the November 18 historical three-browser run of 90/90 are not combined with the December 4 D14 results.

## 10. Conclusion

The framework now has test-scoped booking ownership, unique booking payloads, and a two-worker API project. The user confirmed successful dependency installation, Playwright browser installation, type-checking, one-worker and two-worker API runs, a five-repeat two-worker API run, focused WebKit checkout verification, and the complete-suite stress run `npx playwright test --repeat-each=5` after the cleanup correction.

The first full-suite five-repeat run exposed a cleanup-classification issue: booking creation and authentication returned HTTP 200, while DELETE returned 403 and the fixture reported a failure. The supplied fixture logic indicated that the final GET check did not add a separate failure, suggesting the booking was absent despite the unexpected DELETE status; the GET response itself was not captured in the supplied network snapshot. Cleanup was subsequently changed to use the final resource state as the success criterion, and the user reported that all verification steps—including the full-suite five-repeat stress run—passed afterward. The underlying reason for the original DELETE 403 remains unknown and is not attributed to a reset, authentication defect, race condition, or test-order dependency.

D14 parallel API execution, repeated API execution, and the full-suite stress run have passed according to the user's local results. No execution-order dependency was observed under the tested worker/repeat configurations. A dedicated reverse-order or randomized-order run was not reported, so the evidence demonstrates independence under the configurations tested rather than every possible ordering. Exact aggregate counts for the latest runs were not supplied and have not been inferred.

Unavailable-product testing remains not applicable because the practice application does not expose a reliable inventory-availability state. The empty-cart scenario records the application's zero-value checkout-summary behavior without submitting an empty order.

The framework is ready to proceed to subsequent API automation, CI integration, and expanded regression coverage.
