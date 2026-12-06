# Reporting and Failure Debugging Guide

This guide explains how to read the reports produced by this framework, inspect failure artifacts, reproduce failures, and record evidence-based diagnoses.

The framework tests two independent practice applications:

- **SauceDemo** for browser-based UI tests.
- **Restful Booker** for API tests.

The two suites do not share application data. Use browser reports and browser artifacts for SauceDemo UI failures; use request/response details and API test output for Restful Booker failures.

## 1. Report outputs at a glance

| Output                                      | Location              | What it is for                                                                                                                |
| ------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Terminal output                             | PowerShell / terminal | Live progress, final test summary, and concise failure messages from the `list` reporter.                                     |
| Playwright HTML report                      | `playwright-report/`  | Main report for browser projects and API tests; includes filters, per-test details, errors, steps, and available attachments. |
| Playwright failure artifacts                | `test-results/`       | Per-test screenshots, videos, traces, and other attachments retained by the configured Playwright options.                    |
| Allure results (when Allure is enabled)     | `allure-results/`     | Raw result data written by the `allure-playwright` reporter. It is not itself the browsable HTML report.                      |
| Allure HTML report (when Allure is enabled) | `allure-report/`      | Generated Allure report, separate from Playwright's HTML report.                                                              |

The Playwright configuration in this project uses the `list` and `html` reporters. The HTML reporter writes to `playwright-report/` and uses `open: "never"`, so it must be opened manually after a test run.

Run tests before opening a report. Otherwise, you may inspect the results from an earlier run.

## 2. Generate and open the Playwright HTML report

Run the suite you want to investigate, for example:

```bash
npm test
```

Or run a focused suite:

```bash
npm run test:smoke
npm run test:regression
npm run test:api
```

Open the HTML report:

```bash
npm run report
```

The equivalent Playwright command is:

```bash
npx playwright show-report
```

The report is generated in `playwright-report/`. It can be used to search for a test, filter by outcome or browser project, open a test's details, read the error, review the execution steps, and inspect attached artifacts.

### 2.1 Understand the summary and statuses

Start with the overall summary, then narrow the report by browser project and test outcome.

| Status / result                 | How to interpret it                                                                                                                                      | What to do next                                                                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Passed**                      | The test completed successfully under the configured expectations.                                                                                       | Check that the relevant project/browser and test scope were included. A pass only covers the scenario and environment that actually ran. |
| **Failed**                      | The test ended with an unexpected failure. In CI, check whether retries were exhausted and inspect the final failed attempt as well as earlier attempts. | Open the test details and inspect its error, steps, and attachments.                                                                     |
| **Flaky**                       | An attempt failed but a retry passed. The final outcome may be green, but the earlier failure is evidence of instability.                                | Inspect each attempt. Do not dismiss the issue solely because a retry passed.                                                            |
| **Skipped**                     | The test was not executed, for example because it was intentionally skipped or excluded by selection.                                                    | Confirm that the test was expected to be selected. A skipped test is not a pass.                                                         |
| **Interrupted / timed out run** | The run did not complete normally, or a run-level timeout stopped it.                                                                                    | Check the job/terminal output for cancellation, global timeout, worker crash, or environment interruption.                               |

The number of executions can be higher than the number of distinct test cases when retries or `--repeat-each` are used. Compare browser-project counts and retry attempts before describing a run as fully passing.

This framework uses `retries: process.env.CI ? 2 : 0` in `playwright.config.ts`: local runs do not retry by default, while CI runs can retry failed tests twice. A test that passes only on a retry should be investigated and recorded as flaky rather than treated as evidence that the first failure did not happen.

Some Restful Booker negative-creation tests are deliberately annotated as expected failures because the public practice API has not consistently enforced the expected validation response. Interpret these cases in the context of their `test.fail(true)` annotation and the actual response; do not report the known external API behavior as a newly discovered framework defect without checking the test's documented expectation.

### 2.2 Read an individual test result

For each failed or flaky test:

1. Confirm the test title, file, browser project, and attempt number.
2. Read the complete error message, not only the first line of the summary.
3. Identify the failed assertion or action and the locator, request, or expected value involved.
4. Read the call log and preceding test steps.
5. Open the screenshot, video, or trace when available.
6. Compare the evidence with the expected application state before deciding whether the issue is in the test, the application, the test data, or the execution environment.

A timeout is a symptom, not a root cause. For example, a locator timeout can be caused by an incorrect locator, an unexpected page, failed authentication, slow navigation, or an earlier action that never completed.

## 3. Understand failure artifacts

The current `playwright.config.ts` uses:

```typescript
use: {
  screenshot: "only-on-failure",
  video: "retain-on-failure",
  trace: "retain-on-failure",
},
```

These settings apply to browser tests. Playwright records video and trace data during execution as needed and retains them for failed tests; successful-test artifacts are not retained under these policies.

| Artifact                             | What it tells you                                                                                                                    | How to inspect it                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| **Screenshot** (`test-failed-1.png`) | A still image of the browser state captured for the failed test.                                                                     | Open it from the HTML report or directly from `test-results/`.                        |
| **Video** (`video.webm`)             | A recording of the browser test, useful for seeing what happened before the failure.                                                 | Open it from the HTML report or play the file with a media player that supports WebM. |
| **Trace** (`trace.zip`)              | A time-ordered record of actions and browser state, including action logs, DOM snapshots, and available network/console information. | Open it from the HTML report or use `npx playwright show-trace`.                      |

Failure artifacts are normally stored in a per-test directory under `test-results/`. The precise generated folder name depends on the test title and project, so use the path shown in the report or locate the file rather than assuming an exact directory name.

### 3.1 Open a trace directly

```bash
npx playwright show-trace "test-results/<test-folder>/trace.zip"
```

Replace the placeholder with the real path. In Trace Viewer:

1. Select the action that failed in the **Actions** list or timeline.
2. Read the action details and call log. Note the locator, action, and timeout.
3. Compare the **Before** and **After** DOM snapshots around that action.
4. Inspect the screenshot filmstrip to understand the visible page state over time.
5. Review the **Network** and **Console** information when the problem may involve failed requests, navigation, application errors, or missing resources.
6. Check earlier actions for failed setup, unexpected navigation, or a state transition that did not happen.

A screenshot is useful context but does not prove why the failure occurred. Prefer the trace's action details, call log, and DOM snapshots when diagnosing locator and timing problems.

### 3.2 What missing artifacts mean

- A **UI test** that fails after browser setup should normally have the configured browser failure artifacts. If an artifact is absent, check that the correct test attempt and project are selected, that the failure occurred after a browser page was created, and that the output directory was uploaded or retained.
- **API tests** use Playwright request contexts and do not launch a browser page. They should not be expected to produce browser screenshots or videos. Diagnose them from the HTTP status, request/response data, assertion, API error, and fixture-cleanup output.
- A failure in global setup, test discovery, worker startup, or before a page is created may not have a screenshot or video. Use the terminal output and report error first.
- A passing test normally has no retained screenshot, video, or trace with the current `only-on-failure` / `retain-on-failure` settings.

## 4. Allure Report 3 (when configured)

Allure is a second reporting view; it does not replace the Playwright HTML report or Trace Viewer. Use this section only when `allure-playwright` is installed and registered in the `reporter` array in `playwright.config.ts`.

Run the tests normally so the adapter writes result files to `allure-results/`:

```bash
npm test
```

Generate the report from those results:

```bash
npx allure generate allure-results
```

Open the generated report:

```bash
npx allure open allure-report
```

If the project defines equivalent npm scripts, use those scripts instead. The exact output location can be customized by Allure configuration; this guide assumes the default `allure-results/` and `allure-report/` directories.

Use Allure to review the test hierarchy, status distribution, durations/timeline, categories, and available test details/attachments. Start with failed and broken tests, then open the test's steps and attachment list. The Allure Playwright integration recognizes Playwright traces and can expose them for opening in Playwright Trace Viewer. Other files can be included when the test or adapter attaches them to the result.

Keep the roles of the two reports clear:

- **Playwright HTML** is the first stop for the Playwright test outcome, retry details, built-in artifacts, and trace access.
- **Allure** provides an additional report view and organization of the same test execution data when its reporter is enabled.
- `allure-results/` is raw input for report generation; it is not the final report.

If `allure-results/` is missing, verify the Allure reporter registration and rerun the tests. If `allure-report/` is missing, generate it from the results before trying to open it.

## 5. Reproduce a failure

Run commands from the project root. Start with the narrowest command that still reproduces the problem.

### Run one UI spec in one browser

```bash
npx playwright test tests/ui/cart.spec.ts --project=chromium --workers=1 --retries=0
```

Change the file path and project to match the failing test.

### Run one test by title

```bash
npx playwright test tests/ui/cart.spec.ts --project=chromium --grep "<distinctive test title>" --workers=1 --retries=0
```

### Run one API spec

```bash
npx playwright test tests/api/booking.spec.ts --project=api --workers=1 --retries=0
```

### Debug a UI test interactively

```bash
npx playwright test tests/ui/auth.spec.ts --project=chromium --debug
```

Use the Inspector to step through the test and inspect or refine locators. Do not leave temporary locator changes or debugging-only code in the committed test.

### Run a broader verification after the fix

```bash
npm run test:smoke
npm run test:regression
npm run typecheck
```

For API resource-isolation checks, the project documents a one-worker baseline and repeated two-worker execution in [API Testing](api-testing.md). Keep API debugging separate from the SauceDemo UI suite because the applications do not share data.

## 6. Failure triage checklist

Use the following order to avoid changing selectors or increasing timeouts before understanding the failure.

1. **Confirm the scope.** Identify the exact test, project/browser, run, attempt, and whether it failed locally or only in CI.
2. **Check the environment.** Confirm required `.env` values or GitHub secrets exist, the correct `BASE_URL` / `API_BASE_URL` is in use, browser binaries are installed, and the external practice service is reachable.
3. **Check setup and fixtures.** For UI tests, confirm the authentication setup completed and `playwright/.auth/user.json` was created. For API tests, check authentication, API response status, and cleanup fixture output.
4. **Check the first meaningful failure.** A later assertion may only be a consequence of an earlier navigation, request, or setup failure.
5. **Inspect evidence.** Use the error, call log, trace, DOM snapshots, screenshot, video, and network/console information that actually exists.
6. **Classify the likely cause.** Consider locator/test logic, application behavior, data/state, test isolation, timeout/performance, dependency availability, or CI configuration.
7. **Make the smallest justified change.** Do not use fixed sleeps or increase global timeouts as a substitute for diagnosing the cause. Add an action-specific timeout only when the evidence shows that the existing limit is inappropriate.
8. **Verify the correction.** Rerun the exact failing test, then the relevant spec or project, and finally the applicable smoke/regression suite.

### Common evidence patterns

| Evidence                              | Possible explanation                                                           | Follow-up check                                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Locator matches zero elements         | Wrong selector/name, wrong page, or element not rendered.                      | Inspect the DOM snapshot and the preceding navigation/setup actions.                            |
| Locator matches multiple elements     | Locator is too broad.                                                          | Scope it to a meaningful container or use a more specific accessible locator.                   |
| Element exists but is hidden/disabled | Wrong application state, overlay, or required step not completed.              | Inspect the screenshot, snapshots, and preceding actions.                                       |
| Navigation or request fails           | Network, service availability, URL, or application response problem.           | Inspect trace network entries, status codes, and environment configuration.                     |
| Only CI fails                         | Environment, browser installation, secrets, timing, or concurrency difference. | Compare job environment, browser project, workers, retries, and artifacts with local execution. |
| Passes only on retry                  | Intermittent test, service, timing, or resource-isolation issue.               | Inspect every attempt and try a focused repeated run; do not hide it by relying on retries.     |
| API test fails during teardown        | Cleanup/authentication or external API issue may be masking the test outcome.  | Read fixture teardown errors and verify the created booking's status independently.             |

## 7. Retrieve and inspect CI artifacts

The smoke job uploads the Playwright HTML report as a dedicated artifact named `smoke-playwright-html-report`. It also uploads the separate `smoke-test-artifacts` bundle containing `test-results/` and `allure-results/`. The regression job uploads `regression-test-artifacts`.

GitHub Actions stores the HTML report as a downloadable artifact; it does not render the report directly inside the Actions page. To open the smoke report:

1. Open the workflow run in the repository's **Actions** tab.
2. In the run summary, find the **Artifacts** section.
3. Download `smoke-playwright-html-report` and extract the ZIP file. The extracted directory should contain `index.html` and the report's supporting files.
4. From the project root, run `npx playwright show-report` and pass the path to the extracted directory that contains `index.html`:

   ```bash
   npx playwright show-report "<path-to-extracted-report-directory>"
   ```

   Keep the project dependencies installed so the local Playwright CLI is available. Playwright opens the report in your browser.

5. Download `smoke-test-artifacts` or `regression-test-artifacts` as applicable when you also need the raw failure artifacts or Allure results. Extract the bundle locally; its contents depend on which files were produced.
6. Open a downloaded trace using its extracted path:

   ```bash
   npx playwright show-trace "test-results/<test-folder>/trace.zip"
   ```

7. If the Allure results were uploaded, generate and open the Allure report using the commands in Section 4.

A CI job's green status does not mean every test passed on its first attempt; inspect the report for flaky tests. Likewise, a missing report artifact can mean the test process failed before the reporter generated output, the upload step was skipped/cancelled, or no matching files existed. Check the job log before concluding that the reporter itself is broken.

## 8. Record a meaningful debugging finding

Record reproducible or important failures in `docs/debugging-findings.md`. Include:

- Finding ID and date (or state that the date was not recorded).
- Test file, test title, browser/API project, and command.
- Whether the failure occurred locally, in CI, or both.
- Exact error and failed action/assertion.
- Evidence observed in the report, trace, screenshot, video, or API response.
- Root cause, clearly separated from initial hypotheses.
- Change made and why it addresses the evidence.
- Rerun command and actual result, including browser, worker, and retry details where relevant.

Do not record credentials, tokens, personal data, or unredacted sensitive request/response bodies. Do not label an intermittent failure as fixed until the relevant reruns pass.

## 9. Generated reports and Git

Generated reports and failure artifacts are outputs, not source files. Keep these directories out of normal commits:

```gitignore
/test-results/
/playwright-report/
/allure-results/
/allure-report/
```

Commit reusable documentation, tests, configuration, and code changes. Do not commit generated reports, videos, screenshots, traces, authentication state, `.env`, credentials, or API tokens unless there is a specific reviewed reason to retain a sanitized artifact.

## 10. Official references

- [Playwright HTML reporter and built-in reporters](https://playwright.dev/docs/test-reporters)
- [Playwright running and debugging tests](https://playwright.dev/docs/running-tests)
- [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer)
- [Allure Report 3 with Playwright](https://allurereport.org/docs/playwright/)
- [Allure Report 3: generating reports](https://allurereport.org/docs/v3/generate-report/)
