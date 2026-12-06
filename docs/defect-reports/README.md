# Defect Reports and Controlled Examples

This folder contains three D16-T4 reports based on the current project snapshot.

| ID                                                           | Subject                                                                   | Classification                          | Status                                                       |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------ |
| [DFR-001](DFR-001-booking-missing-lastname-returns-500.md)   | Missing required `lastname` returns HTTP 500 instead of expected HTTP 400 | Evidence-based API defect report        | Observed; external demo API; recheck before escalation       |
| [DFR-002](DFR-002-booking-invalid-totalprice-returns-200.md) | Invalid `totalprice` type returns HTTP 200 instead of expected HTTP 400   | Evidence-based API defect report        | Observed; external demo API; recheck before escalation       |
| [DFR-003](DFR-003-empty-cart-checkout-zero-value-summary.md) | Empty cart can reach checkout overview with a zero-value summary          | Controlled behavior example / candidate | Observation confirmed; defect status requires a product rule |

## Evidence standard

The API reports cite the stored Allure result files included in the reviewed project archive and the corresponding test source. The stored result records the assertion's expected and received HTTP status; it does not contain a captured response body for those calls. The empty-cart example cites the automated test and its stored Allure steps. It is not classified as a confirmed product defect because the repository does not contain an authoritative requirement defining the intended empty-cart behavior.

These are not claims that the two public demo services have accepted or triaged defects. They are portfolio test artifacts documenting observations and expected behavior.
