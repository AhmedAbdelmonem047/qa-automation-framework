# Debugging Findings

Use this document to record meaningful, reproducible automation failures. Keep observed evidence separate from hypotheses, and do not record an example from the debugging guide as an actual incident unless it was reproduced.

## Finding template

### Summary

- **Date:** YYYY-MM-DD
- **Test:** `path/to/spec.spec.ts` — test title
- **Browser/project:** Chromium / Firefox / WebKit / API
- **Command:** Exact command used to reproduce the issue
- **Result:** Failed / flaky / environment blocked

### Failure evidence

- **Failed action or assertion:**
- **Locator or request:**
- **Error message:**
- **Trace / report artifact:**
- **DOM, response, or screenshot observations:**

### Diagnosis

Describe the root cause supported by the evidence. Label anything that remains uncertain.

### Resolution

Describe the code or environment change made.

### Verification

- **Focused rerun:** Pass / Fail / Not run
- **Full suite:** Pass / Fail / Not run
- **Follow-up required:** Yes / No

---

No new finding is recorded in this template file. Add an entry only after investigating an actual failure.
