# DFR-003 — Empty cart reaches checkout overview with a zero-value summary

| Field               | Value                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| Record ID           | DFR-003                                                                                           |
| System              | SauceDemo practice UI                                                                             |
| Component           | Cart-to-checkout transition and order overview                                                    |
| Classification      | Controlled behavior example / candidate report                                                    |
| Status              | Observed; not confirmed as a defect pending product-rule clarification                            |
| Severity / priority | Not assigned until expected behavior is agreed                                                    |
| Test case           | [SD-E2E-001](../test-case-list.md#6-saucedemo--checkout-and-end-to-end-purchase)                  |
| Automation          | `tests/checkout/product-checkout.spec.ts` — `shows the zero-value summary when the cart is empty` |
| Related requirement | REQ-E2E-002                                                                                       |

## Summary

When the cart is empty, the current SauceDemo flow allows navigation to the checkout information step and then to the order overview. The overview contains zero cart items, shows the Finish button, and displays a zero-value subtotal, tax, and total.

This is a recorded behavior example, not a confirmed application defect. The repository does not include a product requirement stating whether checkout must reject an empty cart.

## Preconditions

- A fresh authenticated SauceDemo session is available.
- The cart contains no products.

## Steps to reproduce

1. Open the inventory page and leave the cart empty.
2. Open the cart and confirm it contains zero items and no cart badge.
3. Select Checkout.
4. Enter the valid test customer information.
5. Continue to the order overview.
6. Do not select Finish; stop at the overview.

## Observed result

- Checkout information page is reachable.
- Checkout overview page is reachable.
- The overview contains zero cart items.
- The Finish button is visible.
- Item subtotal, tax, and total are each `$0.00`.

## Expected result — requires confirmation

If the intended business rule is that an order must contain at least one product, the application should prevent progression to the order overview (or otherwise prevent submission) and provide a clear validation message. That rule has not been confirmed by a supplied requirement, so it is stated conditionally.

## Evidence

- Test source: `tests/checkout/product-checkout.spec.ts`, `shows the zero-value summary when the cart is empty`.
- The test asserts zero cart items before and after proceeding, visibility of the Finish button, and zero-value subtotal/tax/total labels.
- Stored Allure result: `allure-results/182e07de-1795-41b9-b181-e7026ba1e650-result.json` records the navigation and zero-value summary assertions as passed.
- The test intentionally stops before clicking Finish; no empty order is submitted by this scenario.

## Impact if empty orders are prohibited

A user could proceed through checkout without selecting a product and reach a final review state that appears ready to submit. The impact depends on whether the application is intended to enforce a non-empty cart.

## Follow-up required

Confirm the expected empty-cart rule with the product owner or authoritative requirements. If empty orders must be blocked, convert this candidate into a confirmed defect with the agreed expected result and retain the test as a negative assertion. If the observed behavior is intentional for this demo, keep the test as a documented behavior/edge-case check and do not report it as a product defect.
