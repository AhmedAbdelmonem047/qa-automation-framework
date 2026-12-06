# Test Case List — QA Automation Framework

## 1. Document information

| Item           | Value                                                      |
| -------------- | ---------------------------------------------------------- |
| Project        | QA Automation Framework                                    |
| Version        | D16 documentation baseline                                 |
| Applications   | SauceDemo (UI), Restful Booker (API)                       |
| Automation     | Playwright Test + TypeScript                               |
| Related plan   | [Test Plan](test-plan.md)                                  |
| Traceability   | [Requirements Traceability Matrix](traceability-matrix.md) |
| Defect records | [Defect Reports](defect-reports/README.md)                 |

This case list describes the 45 distinct automated scenarios currently defined in the repository. Browser projects expand the UI scenarios at execution time; that expansion does not create additional logical test cases. The two Restful Booker malformed-payload tests are intentionally marked as expected failures while the public demo API's validation behavior remains inconsistent with the test expectation.

## 2. Execution conventions

### Shared preconditions

- Dependencies are installed with `npm ci` and the selected Playwright browser binaries are installed.
- The required `.env` values are supplied locally, or the corresponding GitHub Actions secrets are configured.
- SauceDemo is reachable at the configured `BASE_URL` (default: `https://www.saucedemo.com`).
- Restful Booker is reachable at the configured `API_BASE_URL` (default documented in `.env.example`).
- Tests that require an authenticated SauceDemo session use the setup-generated storage state. Tests that validate login or session isolation use a fresh unauthenticated browser context.
- API scenarios create unique booking records and use the test-scoped cleanup fixture where they create data.

### Priority definitions

| Priority | Meaning                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------- |
| P1       | Critical path or core API lifecycle; a failure should block confidence in the release smoke path. |
| P2       | Important functional, negative, resilience, or regression coverage.                               |
| P3       | Visual comparison, supplementary behavior, or exploratory/requirement-confirmation coverage.      |

### Status definitions

| Status                       | Meaning                                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Automated                    | Implemented as an ordinary Playwright test.                                                                                               |
| Automated — expected failure | Implemented, but currently marked with `test.fail(true, ...)` because the observed demo API response does not meet the expected contract. |
| Automated — Chromium only    | Implemented and deliberately skipped in Firefox/WebKit projects.                                                                          |
| Candidate observation        | Automated evidence records behavior, but the product requirement is not defined well enough to confirm a defect.                          |

## 3. SauceDemo — authentication

**Common precondition:** Open SauceDemo in a clean browser context with no authenticated storage state.

| ID          | Scenario / test title                                | Test data and steps                                                           | Expected result                                                                                                               | Priority | Automation mapping / status                                                                          |
| ----------- | ---------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------- |
| SD-AUTH-001 | Successful login                                     | Submit the standard practice user's valid credentials.                        | Navigate to inventory; Products heading and product list are visible; six products are displayed.                             | P1       | `tests/ui/auth.spec.ts` — `successful login`; `@smoke`, `@regression`; Automated                     |
| SD-AUTH-002 | Locked-out user cannot log in                        | Submit the locked-out practice user's credentials.                            | Remain on the login page and show the locked-out user error.                                                                  | P2       | `tests/ui/auth.spec.ts` — `Locked-out user cannot log in`; Automated                                 |
| SD-AUTH-003 | Performance-glitch user can log in                   | Submit the performance-glitch user's valid credentials.                       | Navigate to inventory; product list, Products heading, and six products become visible within the extended assertion timeout. | P2       | `tests/ui/auth.spec.ts` — `Successful login with performance glitch user`; Automated                 |
| SD-AUTH-004 | Invalid username                                     | Submit an unknown username with the valid practice password.                  | Remain on login page and show the invalid username/password message.                                                          | P2       | `tests/ui/auth.spec.ts` — `Login with invalid username`; Automated                                   |
| SD-AUTH-005 | Invalid password                                     | Submit the standard username with an incorrect password.                      | Remain on login page and show the invalid username/password message.                                                          | P2       | `tests/ui/auth.spec.ts` — `Login with invalid password`; Automated                                   |
| SD-AUTH-006 | Invalid username and password                        | Submit invalid values in both fields.                                         | Remain on login page and show the invalid username/password message.                                                          | P2       | `tests/ui/auth.spec.ts` — `Login with invalid username and password`; Automated                      |
| SD-AUTH-007 | Empty username                                       | Submit an empty username and a non-empty password.                            | Remain on login page and show the username-required message.                                                                  | P2       | `tests/ui/auth.spec.ts` — `Login with empty username`; Automated                                     |
| SD-AUTH-008 | Empty password                                       | Submit a valid username and an empty password.                                | Remain on login page and show the password-required message.                                                                  | P2       | `tests/ui/auth.spec.ts` — `Login with empty password`; Automated                                     |
| SD-AUTH-009 | Empty username and password                          | Submit both fields empty.                                                     | Remain on login page and show the username-required message.                                                                  | P2       | `tests/ui/auth.spec.ts` — `Login with empty username and password`; Automated                        |
| SD-AUTH-010 | Browser contexts do not share authenticated sessions | Log in in context 1; request the inventory URL in a separate empty context 2. | Context 1 reaches inventory; context 2 is redirected to/retains the login page.                                               | P2       | `tests/ui/auth.spec.ts` — `Separate browser contexts do not share authenticated sessions`; Automated |

## 4. SauceDemo — inventory

**Common precondition:** Use the authenticated storage state and navigate to the inventory page.

| ID         | Scenario / test title                                | Steps                                                                                                            | Expected result                                                               | Priority | Automation mapping / status                                                   |
| ---------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------- |
| SD-INV-001 | Inventory visibility                                 | Open inventory.                                                                                                  | Product list is visible.                                                      | P1       | `tests/ui/inventory.spec.ts` — `Inventory visibility`; `@smoke`; Automated    |
| SD-INV-002 | Product count                                        | Read inventory product cards.                                                                                    | Exactly six product cards are displayed.                                      | P2       | `tests/ui/inventory.spec.ts` — `Product count`; Automated                     |
| SD-INV-003 | Product information                                  | Read all product names and prices.                                                                               | Six products are returned; each name and price is non-empty.                  | P2       | `tests/ui/inventory.spec.ts` — `Product information`; Automated               |
| SD-INV-004 | Price ascending sorting                              | Select price low-to-high.                                                                                        | Product prices are in non-decreasing numeric order.                           | P2       | `tests/ui/inventory.spec.ts` — `Price ascending sorting`; Automated           |
| SD-INV-005 | Price descending sorting                             | Select price high-to-low.                                                                                        | Product prices are in non-increasing numeric order.                           | P2       | `tests/ui/inventory.spec.ts` — `Price descending sorting`; Automated          |
| SD-INV-006 | Name ascending sorting                               | Select name A-to-Z.                                                                                              | Product names are in ascending locale order.                                  | P2       | `tests/ui/inventory.spec.ts` — `Name ascending sorting`; Automated            |
| SD-INV-007 | Name descending sorting                              | Select name Z-to-A.                                                                                              | Product names are in descending locale order.                                 | P2       | `tests/ui/inventory.spec.ts` — `Name descending sorting`; Automated           |
| SD-INV-008 | Product information remains associated after sorting | Capture original name/price pairs; sort by price; compare each product's displayed price with its original pair. | The same products remain present and each product retains its matching price. | P2       | `tests/ui/inventory.spec.ts` — `Product information after sorting`; Automated |

## 5. SauceDemo — cart

**Common precondition:** Open the authenticated inventory page with an initially empty cart.

| ID          | Scenario / test title                            | Steps                                                    | Expected result                                                         | Priority | Automation mapping / status                                                             |
| ----------- | ------------------------------------------------ | -------------------------------------------------------- | ----------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------- |
| SD-CART-001 | Cart is initially empty                          | Inspect cart link and badge.                             | Cart link is visible and cart badge is hidden.                          | P2       | `tests/ui/cart.spec.ts` — `Cart is initially empty`; Automated                          |
| SD-CART-002 | Add a product to cart                            | Add Sauce Labs Backpack from inventory.                  | Badge displays `1`; product action changes to Remove.                   | P1       | `tests/ui/cart.spec.ts` — `Add product to cart`; `@smoke`; Automated                    |
| SD-CART-003 | Remove product from inventory                    | Add the backpack, then remove it from inventory.         | Badge disappears and product action changes back to Add to cart.        | P2       | `tests/ui/cart.spec.ts` — `Remove product from inventory`; Automated                    |
| SD-CART-004 | Cart displays correct products and prices        | Add backpack and bike light; open cart.                  | Cart contains exactly two expected products with their expected prices. | P2       | `tests/ui/cart.spec.ts` — `Cart contains the correct products and prices`; Automated    |
| SD-CART-005 | Cart count updates for multiple products         | Add backpack, bike light, and bolt T-shirt one by one.   | Badge progresses from `1` to `2` to `3`.                                | P2       | `tests/ui/cart.spec.ts` — `Cart count updates when adding multiple products`; Automated |
| SD-CART-006 | Remove selected product from cart page           | Add backpack and bike light; remove backpack from cart.  | Badge and item count decrease to one; only bike light remains.          | P2       | `tests/ui/cart.spec.ts` — `Remove selected product from cart page`; Automated           |
| SD-CART-007 | Cart becomes empty after removing all products   | Add two products; remove both from cart.                 | Cart has zero items and the badge is hidden.                            | P2       | `tests/ui/cart.spec.ts` — `Cart becomes empty after removing all products`; Automated   |
| SD-CART-008 | Cart state persists after returning to inventory | Add backpack; open cart; continue shopping; reopen cart. | Badge remains `1` and backpack remains in cart.                         | P2       | `tests/ui/cart.spec.ts` — `Cart state persists after returning to inventory`; Automated |

## 6. SauceDemo — checkout and end-to-end purchase

**Common precondition:** Use the authenticated user and valid test customer data. Checkout negative scenarios begin with one selected product.

| ID         | Scenario / test title                                | Steps and data                                                                                                                                                | Expected result                                                                                                                                                                                                                         | Priority | Automation mapping / status                                                                                                           |
| ---------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| SD-CHK-001 | Complete a valid purchase and verify order summary   | Add Sauce Labs Backpack; enter valid customer details; continue to overview; verify product, subtotal `$29.99`, tax `$2.40`, total `$32.39`; finish purchase. | Order completion page appears with the expected confirmation heading and message.                                                                                                                                                       | P1       | `tests/ui/checkout.spec.ts` — `Complete a valid purchase and verify order summary`; `@smoke`, `@regression`; Automated                |
| SD-CHK-002 | Reject checkout with missing first name              | Leave first name empty; provide last name and postal code; continue.                                                                                          | Remain on information step and show `Error: First Name is required`.                                                                                                                                                                    | P2       | `tests/ui/checkout.spec.ts` — `Reject checkout with missing first name`; Automated                                                    |
| SD-CHK-003 | Reject checkout with missing last name               | Provide first name and postal code; leave last name empty; continue.                                                                                          | Remain on information step and show `Error: Last Name is required`.                                                                                                                                                                     | P2       | `tests/ui/checkout.spec.ts` — `Reject checkout with missing last name`; Automated                                                     |
| SD-CHK-004 | Reject checkout with missing postal code             | Provide first and last names; leave postal code empty; continue.                                                                                              | Remain on information step and show `Error: Postal Code is required`.                                                                                                                                                                   | P2       | `tests/ui/checkout.spec.ts` — `Reject checkout with missing postal code`; Automated                                                   |
| SD-E2E-001 | Observe empty-cart checkout behavior                 | Keep cart empty; open cart; continue to checkout; enter valid customer information; continue to overview. Do not click Finish.                                | Current observed behavior: checkout overview is reachable with zero cart items, Finish button visible, and item subtotal, tax, and total all `$0.00`. This is an observation pending product-rule confirmation, not a confirmed defect. | P3       | `tests/checkout/product-checkout.spec.ts` — `shows the zero-value summary when the cart is empty`; Candidate observation; see DFR-003 |
| SD-E2E-002 | Complete a multi-product purchase and verify details | Add backpack and bike light; inspect cart; remove neither; enter customer details; verify both items and calculated summary; complete order.                  | Two selected products remain in summary; item subtotal `$39.98`, tax `$3.20`, total `$43.18`; order confirmation appears.                                                                                                               | P1       | `tests/checkout/product-checkout.spec.ts` — `completes a multi-product order and verifies purchase details`; Automated                |

## 7. SauceDemo — network and visual regression

| ID         | Scenario / test title                     | Preconditions and steps                                                                                           | Expected result                                                                                                                              | Priority | Automation mapping / status                                                                 |
| ---------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------- |
| SD-NET-001 | Successfully loads a mocked product image | Intercept the backpack image request and return HTTP 200 with a valid SVG; reload inventory.                      | Intercepted response is 200; image has a positive natural width; product name and Add to cart action remain available; product can be added. | P2       | `tests/ui/network-mocking.spec.ts` — `Successfully loads a mocked product image`; Automated |
| SD-NET-002 | Handles a failed product image response   | Intercept the backpack image request and return HTTP 503; reload inventory.                                       | Image natural width is zero, but product card/name and Add to cart action remain usable; product can still be added.                         | P2       | `tests/ui/network-mocking.spec.ts` — `Handles a failed product image response`; Automated   |
| SD-VIS-001 | Login panel matches baseline              | In Chromium, open the login page in an unauthenticated context and capture the login panel.                       | Login panel screenshot matches the committed baseline.                                                                                       | P3       | `tests/ui/visual.spec.ts` — `login panel matches baseline`; Chromium only                   |
| SD-VIS-002 | Inventory components match baseline       | In Chromium, open inventory, sort A-to-Z, wait for product images to decode, and capture header and product list. | Header and product-list screenshots match the committed baselines.                                                                           | P3       | `tests/ui/visual.spec.ts` — `inventory components match baseline`; Chromium only            |

## 8. Restful Booker — API

**Common precondition:** Restful Booker is reachable and the configured API credentials are available for authenticated cases. Create scenarios use unique data and the `bookingCleanup` fixture; tests do not rely on a pre-existing booking ID.

| ID         | Scenario / test title                                      | Request / steps                                                                                  | Expected result                                                                                                                              | Priority | Automation mapping / status                                                                                          |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------- |
| RB-API-001 | Health check                                               | `GET /ping`.                                                                                     | HTTP 201 and response body `Created`.                                                                                                        | P1       | `tests/api/booking.spec.ts` — `Health check returns 201 Created`; `@api`, `@regression`, `@smoke`; Automated         |
| RB-API-002 | Create booking successfully                                | `POST /booking` with a valid booking payload.                                                    | HTTP 200; response contains a booking ID and a booking matching submitted data.                                                              | P1       | `tests/api/booking.spec.ts` — `Create booking successfully`; `@api`, `@regression`, `@smoke`; Automated              |
| RB-API-003 | Retrieve booking by ID                                     | Create a booking, then `GET /booking/{id}`.                                                      | HTTP 200; returned booking matches the created data and schema.                                                                              | P1       | `tests/api/booking.spec.ts` — `Retrieve booking by ID successfully`; Automated                                       |
| RB-API-004 | Update booking with authentication                         | Create a booking; `PUT /booking/{id}` with a valid token and modified fields; retrieve it again. | Update and follow-up GET return HTTP 200; booking contains the updated values.                                                               | P1       | `tests/api/booking.spec.ts` — `Update booking successfully with authentication`; Automated                           |
| RB-API-005 | Delete booking with authentication                         | Create a booking; `DELETE /booking/{id}` with a valid token; retrieve it again.                  | DELETE returns HTTP 201; follow-up GET returns HTTP 404.                                                                                     | P1       | `tests/api/booking.spec.ts` — `Delete booking successfully with authentication`; Automated                           |
| RB-API-006 | Reject booking creation when required last name is missing | `POST /booking` with a payload based on valid data but without `lastname`.                       | Expected HTTP 400. Captured result returned HTTP 500; this is a known API validation limitation and is retained as an expected-failure test. | P2       | `tests/api/booking.spec.ts` — `Reject booking creation when a required field is missing`; `test.fail(true)`; DFR-001 |
| RB-API-007 | Reject booking creation with invalid data type             | `POST /booking` with `totalprice` set to the string `not-a-number`.                              | Expected HTTP 400. Captured result returned HTTP 200; this is a known API validation limitation and is retained as an expected-failure test. | P2       | `tests/api/booking.spec.ts` — `Reject booking creation with an invalid data type`; `test.fail(true)`; DFR-002        |
| RB-API-008 | Reject booking update without authentication               | Create a booking; send `PUT /booking/{id}` without a token; retrieve the booking.                | PUT returns HTTP 403 and original booking data remains unchanged.                                                                            | P2       | `tests/api/booking.spec.ts` — `Reject booking update without authentication`; Automated                              |
| RB-API-009 | Reject booking deletion with invalid token                 | Create a booking; send `DELETE /booking/{id}` with an invalid token; retrieve the booking.       | DELETE returns HTTP 403 and original booking remains present and unchanged.                                                                  | P2       | `tests/api/booking.spec.ts` — `Reject booking deletion with an invalid token`; Automated                             |

## 9. Execution commands

Run the complete configured suite:

```bash
npm test
```

Run smoke coverage:

```bash
npm run test:smoke
```

Run regression coverage:

```bash
npm run test:regression
```

Run API cases only:

```bash
npm run test:api
```

List discovered tests without executing them:

```bash
npx playwright test --list
```

The selected UI browser projects are controlled by `BROWSERS` in the environment. Visual cases are deliberately skipped outside Chromium. The current discovered-case count should be rechecked after adding, removing, or changing test projects; browser-expanded counts are not the same as the 45 logical case IDs in this document.

## 10. Known limitations and exclusions

- RB-API-006 and RB-API-007 are expected-failure tests because the stored evidence shows responses that differ from the expected HTTP 400 validation response. Review the markers when the public API behavior changes.
- SD-E2E-001 records an observed workflow only. The repository has no authoritative business requirement stating whether an empty cart must be blocked, so DFR-003 is a candidate report rather than a confirmed defect.
- Visual comparisons run in Chromium only.
- A reliable out-of-stock state is not available in the selected SauceDemo practice application; unavailable-product testing is N/A.
- SauceDemo and Restful Booker are separate systems. No cross-application UI/API workflow or shared test data is claimed.
- See the [Test Plan](test-plan.md) for full scope, risks, entry/exit criteria, and exclusions.
