# Debugging Findings

This document records historical, reproducible automation findings that were documented in the test execution report. Their original discovery dates and exact reproduction commands were not retained, so they are explicitly marked as not supplied rather than inferred.

## FIND-001: Performance-glitch user intermittently exceeded the WebKit assertion timeout

- **Date:** Not supplied in the original record
- **Test:** Successful login with `performance_glitch_user`
- **Browser/project:** WebKit
- **Command:** Original stress-run command not retained
- **Result:** Initially intermittent; subsequent 30-run verification passed

### Failure evidence (FIND-001)

- Login succeeded and navigation reached the inventory URL.
- The inventory list intermittently failed to become visible within the default 5-second assertion timeout.
- The initial WebKit stress run recorded 22 passed and 8 failed.

### Diagnosis (FIND-001)

The performance-glitch account introduces additional application delay. During selector refactoring, a previously used 15-second visibility timeout had been omitted. The exact underlying application timing behavior was not independently established.

### Resolution (FIND-001)

Restored a test-specific 15-second visibility assertion for the inventory product list and retained checks for the Products heading and expected product count.

### Verification (FIND-001)

- **Focused rerun:** 30 consecutive executions passed after restoring the timeout.
- **Full suite:** The November 18, 2026 historical baseline recorded 90/90 passing across Chromium, Firefox, and WebKit.
- **Follow-up required:** No known follow-up for this specific timeout finding; re-evaluate if WebKit failures recur.

## FIND-002: WebKit intermittently failed to retain the checkout first name

- **Date:** Not supplied in the original record
- **Test:** Checkout form validation / first-name entry
- **Browser/project:** WebKit
- **Command:** Original 40-repeat diagnostic command not retained
- **Result:** Intermittent; subsequent targeted validation was reported passing

### Failure evidence (FIND-002)

- Chromium and Firefox repeated executions passed.
- WebKit sometimes displayed the first-name validation message when the test expected a last-name or postal-code validation message.
- Input-value diagnostics identified cases where the first-name field remained empty after the original `fill()` interaction.
- The original targeted diagnostic run recorded 35 passed and 5 failed out of 40 executions.

### Diagnosis (FIND-002)

The first-name input was not consistently populated during the observed WebKit runs. The cause of the browser/application interaction was not conclusively established.

### Resolution (FIND-002)

The `CheckoutPage` now sends non-empty first-name values through `typeFirstName()`, which clicks the input and uses `pressSequentially()`. Empty first-name scenarios continue to use `fill("")` so required-field validation remains testable. The shared `fillCustomerInformation()` method also uses `fillFirstName()` so successful checkout paths follow the same behavior.

### Verification (FIND-002)

- **Focused rerun:** The original project notes reported targeted WebKit validation passing after the keyboard-entry change, but the exact command and counts were not retained. Source review on December 4, 2026 found that the helper existed but the shared first-name methods did not call it. The current Page Object now routes non-empty first names through the keyboard-entry method; a fresh focused run is still required.
- **Full suite:** The November 18, 2026 historical baseline predates the later checkout work and is not fresh verification of the current implementation.
- **Follow-up required:** Run the current checkout tests in WebKit, including successful checkout, checkout validation, and the missing-first-name case.
