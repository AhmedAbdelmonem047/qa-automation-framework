# Requirements Traceability Matrix — QA Automation Framework

## 1. Purpose and conventions

This matrix links the project-level functional requirements to the test cases and their implementation files. Requirement IDs are documentation identifiers for this portfolio project; they do not imply that either demo service supplied a formal product requirements document.

- **Covered:** at least one automated case maps to the requirement.
- **Covered with known limitation:** automated coverage exists, but a recorded API response does not meet the expected validation contract.
- **Observation only:** automated evidence exists, but the expected product rule is not confirmed.
- **N/A:** the selected practice application does not expose a reliable state for the proposed scenario.

The UI application (SauceDemo) and API application (Restful Booker) are independent targets. There is no hybrid UI/API requirement between them.

## 2. Traceability matrix

| Requirement ID | Requirement / expected capability                                                                                 | Mapped test cases       | Automation source                                                     | Coverage status                                                             | Related defect record |
| -------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------- |
| REQ-AUTH-001   | A valid standard user can authenticate and reach the inventory page.                                              | SD-AUTH-001             | `tests/ui/auth.spec.ts`                                               | Covered; smoke + regression                                                 | —                     |
| REQ-AUTH-002   | Locked-out and invalid/blank credentials are rejected with clear feedback.                                        | SD-AUTH-002–SD-AUTH-009 | `tests/ui/auth.spec.ts`                                               | Covered                                                                     | —                     |
| REQ-AUTH-003   | Authentication state is isolated between independent browser contexts.                                            | SD-AUTH-010             | `tests/ui/auth.spec.ts`                                               | Covered                                                                     | —                     |
| REQ-INV-001    | Inventory loads with the expected number of products and non-empty product information.                           | SD-INV-001–SD-INV-003   | `tests/ui/inventory.spec.ts`                                          | Covered; inventory visibility is smoke                                      | —                     |
| REQ-INV-002    | Product sorting supports ascending/descending name and price order without changing product-to-price association. | SD-INV-004–SD-INV-008   | `tests/ui/inventory.spec.ts`                                          | Covered                                                                     | —                     |
| REQ-CART-001   | Users can add and remove products and the cart badge/count reflects the cart contents.                            | SD-CART-001–SD-CART-007 | `tests/ui/cart.spec.ts`                                               | Covered; add-to-cart is smoke                                               | —                     |
| REQ-CART-002   | Cart contents remain available when navigating between inventory and cart.                                        | SD-CART-008             | `tests/ui/cart.spec.ts`                                               | Covered                                                                     | —                     |
| REQ-CHK-001    | A valid single-product checkout shows correct product, subtotal, tax, total, and completion confirmation.         | SD-CHK-001              | `tests/ui/checkout.spec.ts`                                           | Covered; smoke + regression                                                 | —                     |
| REQ-CHK-002    | Checkout rejects missing required customer fields and identifies the missing field.                               | SD-CHK-002–SD-CHK-004   | `tests/ui/checkout.spec.ts`                                           | Covered                                                                     | —                     |
| REQ-E2E-001    | A multi-product purchase preserves selected products and calculates its order summary correctly.                  | SD-E2E-002              | `tests/checkout/product-checkout.spec.ts`                             | Covered                                                                     | —                     |
| REQ-E2E-002    | Empty-cart checkout behavior is observed and documented without submitting an empty order.                        | SD-E2E-001              | `tests/checkout/product-checkout.spec.ts`                             | Observation only; product rule needs confirmation                           | DFR-003 (candidate)   |
| REQ-NET-001    | Product cards remain understandable and usable when the product image request succeeds or fails.                  | SD-NET-001–SD-NET-002   | `tests/ui/network-mocking.spec.ts`                                    | Covered with controlled HTTP 200 and 503 responses                          | —                     |
| REQ-VIS-001    | Selected stable login and inventory components match reviewed visual baselines.                                   | SD-VIS-001–SD-VIS-002   | `tests/ui/visual.spec.ts` and `tests/ui/visual.spec.ts-snapshots/`    | Covered; Chromium only                                                      | —                     |
| REQ-API-001    | Restful Booker health check and valid booking creation/retrieval work as expected.                                | RB-API-001–RB-API-003   | `tests/api/booking.spec.ts`, `utils/api-client.ts`                    | Covered; create and health are smoke                                        | —                     |
| REQ-API-002    | Authenticated booking update and delete operations change the resource as expected.                               | RB-API-004–RB-API-005   | `tests/api/booking.spec.ts`, `utils/api-client.ts`                    | Covered                                                                     | —                     |
| REQ-API-003    | Booking creation rejects missing required fields and invalid field types with a client-validation response.       | RB-API-006–RB-API-007   | `tests/api/booking.spec.ts`, `test-data/booking-data.ts`              | Covered with known limitation; actual results differ from expected HTTP 400 | DFR-001, DFR-002      |
| REQ-API-004    | Protected booking mutations reject missing/invalid authentication and do not modify the booking.                  | RB-API-008–RB-API-009   | `tests/api/booking.spec.ts`, `utils/api-auth.ts`, `fixtures/index.ts` | Covered                                                                     | —                     |

## 3. Coverage summary

| Area                              | Logical cases | Coverage notes                                                                                    |
| --------------------------------- | ------------: | ------------------------------------------------------------------------------------------------- |
| SauceDemo authentication          |            10 | Positive, locked-out, invalid/blank input, and context-isolation coverage.                        |
| SauceDemo inventory               |             8 | Visibility, data presence, sort order, and data association.                                      |
| SauceDemo cart                    |             8 | Initial state, add/remove, counts, prices, empty state, and persistence.                          |
| SauceDemo checkout and end-to-end |             6 | Single-item purchase, required-field validation, empty-cart observation, and multi-item purchase. |
| SauceDemo network and visual      |             4 | Controlled image success/failure and Chromium visual baselines.                                   |
| Restful Booker API                |             9 | Health, CRUD lifecycle, negative payloads, and authorization.                                     |
| **Total**                         |        **45** | **All current logical case IDs are listed in `test-case-list.md`.**                               |

The current project configuration can expand UI cases into browser-specific test entries. At the D16-T4 review snapshot, `npx playwright test --list` reported 118 discovered entries across nine files: 45 logical scenarios expanded across configured browser projects, nine API cases, and one authentication setup test. This is a discovery count, not a pass count; visual cases are marked to skip outside Chromium, and actual execution results must be taken from a run report.

## 4. Gaps, caveats, and change control

- **Known API validation limitations:** RB-API-006 and RB-API-007 remain marked as expected failures until a fresh API run demonstrates the intended 400 responses. See DFR-001 and DFR-002.
- **Business-rule confirmation:** SD-E2E-001 has reproducible observations, but no supplied requirement says whether empty-cart checkout must be prevented. Treat DFR-003 as a candidate, not a confirmed defect.
- **Unavailable inventory state:** out-of-stock behavior is N/A because the selected SauceDemo practice app does not expose a reliable stock/availability condition.
- **Browser scope:** visual tests are Chromium-only. Other UI coverage depends on the `BROWSERS` environment setting and on the browser projects actually executed.
- **No cross-system trace:** SauceDemo and Restful Booker are separate practice applications. No shared transaction or hybrid UI/API scenario is included.
- Update this matrix whenever a requirement, case ID, automated test, or known limitation changes. A case should not be marked covered solely because a file exists; the test must contain an assertion relevant to the mapped requirement.
