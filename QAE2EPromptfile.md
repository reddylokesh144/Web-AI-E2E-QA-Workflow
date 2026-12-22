 Functional End-to-End QA Workflow (Google Chrome Dedicated)




## Workflow Overview




This workflow guides an AI agent through a 6-step QA process that turns a **PM-prioritized user story** into functional end-to-end Playwright tests and a report. Do not commit unless explicitly requested. Risk comes from the PM and is not re-scored by the agent; a HIGH label does not expand the workflow beyond functional E2E testing. Cover the user journeys and observable outcomes in the acceptance criteria, including relevant validation and edge cases within the case cap. All browser work targets **Google Chrome**. Tests stay atomic (one behavior per test), data-driven where one rule has many inputs, and run in parallel to keep wall-clock time down.




### Execution rules (apply to every step)
- **Functional E2E scope only:** do not add security testing, vulnerability probes, credential-masking checks, account-enumeration checks, or authorization-bypass tests. Login, session persistence, and logout are included only when required by the story's functional acceptance criteria. Keep credentials out of outputs and use test accounts; these are execution safeguards, not additional test cases.
- **Execution mode:** default to FAST E2E. Combine planning and browser discovery, skip a separate per-case exploratory pass, and preserve the agreed automated scenario coverage. Use AUDIT mode when the user explicitly requests independent exploratory execution and per-case screenshot evidence. State the selected mode in the report; FAST does not provide equivalent exploratory evidence.
- **Reuse first:** inspect only story-relevant tests, helpers, plans, configuration, and prior locator evidence. Validate reused evidence against the current UI when necessary; do not assume historical results are current passes.
- **Bound agent overhead:** for this suite of at most 8 cases, use one planner pass, one generator pass, and a healer only if automation failures need repair. Do not spawn an agent per case or describe group. Parallelize independent tests with Playwright workers. Browser agents may run concurrently only when their browser contexts and mutable state are isolated.
- **Workers:** run Playwright with `--workers=10` locally. Do not force a single worker.
- **Shared account safety:** logged-in tests use saved `storageState` from the auth setup project rather than each logging in. Isolate tests that invalidate server-side sessions; run logout after other shared-account tests, or use a separate account. Maintain a run-wide ledger: at most ONE wrong-password submission across discovery, exploration, automation, and reruns. If already consumed, omit that case from automation and disclose exploratory-only coverage. Never retry that submission.
- **Single initial execution:** Step 4 owns the initial full suite run. Step 5 consumes its results and reruns only affected tests. Do not repeat the full suite merely because the workflow advanced a step.
- **Bounded retries:** healing and re-runs are capped as stated in Step 5. No open-ended loops.
- **Timing:** record elapsed time for discovery/planning, exploration (if any), generation, initial execution, healing, and reporting, plus total wall-clock time. Separate agent/browser discovery time from Playwright runtime. Mark unavailable measurements as unknown; do not invent timings or promise a runtime target. Keep the report concise and reuse existing artifacts.




---




## 🎯 STEP 1: Read User Story and Risk




### Prompt
```text
I need to start a new testing workflow. Please read the user story from the file:
user-stories/user-story.md


1. Read the PM-assigned risk level from the story (field: "Risk:"). Use it as given. Do NOT re-score it.
  - If the field is missing, treat the story as HIGH risk and state that assumption in the summary.
2. Summarize the key requirements, acceptance criteria, and testing scope.
3. Break every acceptance criterion into individual, atomic testable behaviors.
4. Identify the functional journeys and relevant validation or edge cases implied by the acceptance criteria. Do not add a separate risk-based testing checklist. A HIGH-risk label does not add out-of-scope cases.
5. Record the application base URL and test credentials source (credentials are read from the story or environment variables; never write plaintext secrets into outputs).


Expected Output
- Summary of the user story and its PM risk level
- Acceptance criteria broken into atomic behaviors
- Functional journeys and relevant validation or edge cases to cover
- Base URL and credential source
```




---




## 📝 STEP 2: Create Test Plan and Discover Shared Flows




### Prompt
```text
Based on the user story in user-stories/user-story.md that we just reviewed, use the playwright-test-planner agent to:


1. Read the application URL and test credentials source from the story.
2. Combine planning and browser discovery in one pass. Inspect existing helpers and locator evidence first. Explore each distinct UI flow only once to resolve its controls, state requirements, and application quirks; do not execute every planned case here. Analyze every acceptance criterion and its functional outcomes, recording any unresolved interactions for Step 3. Save verified locators and discovery observations to test-results/exploratory-findings.md, clearly labeled as discovery rather than per-case execution results. Do not record unexecuted cases as PASS.
3. Target browser runtime strictly to Google Chrome.
4. Create a functional E2E test plan using only categories relevant to the acceptance criteria:
  - Happy path: each acceptance criterion end to end, as a separate behavior with its observable outcome
  - Validation: required fields, invalid formats, or user-facing errors relevant to that journey
  - Boundary: important empty, minimum, or maximum values only where a functional rule is defined; do not invent limits
  - Session: login persistence or logout only when required by the acceptance criteria
  - Recovery: retry behavior only when specified by the acceptance criteria; do not add network/server fault injection by default
  - Keyboard: Enter-key submission only when required by the acceptance criteria
  Baseline: one happy-path case per acceptance criterion, plus the most important applicable validation and edge cases. A standard story lands at 3-6 cases; this is not a quota. Do not invent cases to fill categories.
  The hard cap is 8 executable cases per story, regardless of PM risk. Fill acceptance-criterion coverage first, then add only distinct functional failures from Step 1. Drop duplicate checks and do not fill unused slots with unrelated checks. If acceptance criteria or relevant functional edge cases remain uncovered at the cap, list those gaps without adding cases beyond the cap.
5. Save the test plan as: specs/test-plan.md


Each test case must include:
- Test case ID (TC-01, TC-02, ...) and title
- Acceptance criterion it maps to and its functional category (happy, validation, boundary, session, recovery, keyboard)
- State reset requirement: R1 = logged out (clear cookies and storage, navigate to base URL); R2 = logged in (R1, then use the saved auth state)
- Test data
- Short numbered steps (2-5 operational steps)
- One primary expected outcome


Use a single data-driven group when several inputs test the same rule: loop over data rows and declare a uniquely named Playwright test() for each row. Playwright Test does not provide test.each. Each executable row counts toward the 8-case cap.


Case quality bar (apply to every case before it goes in the plan):
- Catches a real functional failure: name the bug it would catch (for example, "valid login does not reach the homepage"). If you cannot name one, drop the case.
- Tests a meaningful behavior, not a single element's presence. Do not write a case whose only check is that a button, link, or field is visible (for example, "Continue with email is visible" or "Email address field is visible"). Those checks are covered by the flow that uses them: if a later case needs the email field, the field's presence is proven there.
- Maps to one acceptance criterion and one functional category.
- Has one primary expected outcome that can be checked with a single assertion.
- Is independent of other cases and can run in any order.
- Is not a rewording of another case. Two cases that fail for the same reason share one parameterized group if their inputs differ.
- Avoids the account risks in Step 3 (no extra wrong-password attempts, no account changes).


Interaction budget and shared flows:
- An interaction is a click in a test body. Fills, typing, key presses, selects, hovers, navigations, and assertions do not count.
- Each test has at most 5 interactions in its body. If a case needs more, split it.
- A flow that appears in more than one case is written once as a named shared flow (for example F1 = open the email step, F2 = reach the password step with the valid email). Cases reference the flow by name and do not restate its steps.


Expected Output
- specs/test-plan.md with every case tagged by acceptance criterion and functional category
- A coverage summary: count of cases per functional category and any uncovered acceptance criteria or relevant functional edge cases (with the reason)
- Discovery notes with verified locators, shared flows, quirks, and unresolved interactions
```




---




## 🧪 STEP 3: Resolve Discovery Gaps or Perform AUDIT Exploration




### Prompt
```text
Use Playwright MCP browser tools strictly on Google Chrome, following the selected execution mode.


Read specs/test-plan.md and the discovery notes in test-results/exploratory-findings.md.


FAST E2E (default): resolve only interactions still unknown after Step 2. If none remain, perform no browser work in this step. Do not replay all cases, take passing screenshots, or assign exploratory PASS results to unexecuted cases. Record that full exploratory execution was skipped; the initial automation run will verify the planned scenarios.


AUDIT: execute every planned exploratory case for independent evidence, reusing current-run discovery evidence only when it fully verifies that case. Group scenarios by reset class (R1 logged out, R2 logged in). Use isolated browser contexts and the saved auth state for R2 cases. Respect session-invalidating test ordering and the run-wide wrong-password limit. Do not replay a wrong-password submission already recorded in the ledger.


Operational rules:
1. Session Isolation: use a fresh context per scenario, empty for R1 and initialized from saved auth state for R2; navigate freshly to the base URL. Do not clear the auth state needed by R2. Do not let state from one test pollute another.
2. Timeout Guard: 10 seconds per action. Do not wait on networkidle or on pending background requests.
3. Test Scope: verify the single behavior, capture the result, reset.
4. Verify expected results match actual results.
5. Screenshots: FAST captures failures or blockers only; AUDIT captures exactly one screenshot per executed scenario, at its verified outcome or failure point. Never replay a scenario solely to obtain a screenshot.
  - No screenshots of intermediate steps, page loads, modal openings, navigation, or retries.
  - Use browser_snapshot (accessibility tree) to find elements and check state.
  - Name the file <TC-ID>-<short-slug>.png (e.g., TC-05-empty-email-error.png) directly in test-results/. Do NOT create a screenshots/ folder.
6. Account safety: at most ONE wrong-password attempt across the whole run. Do not submit "Forgot your password?". Do not change account settings.
7. Update test-results/exploratory-findings.md without duplicating Step 2 notes. For each executed case, record Result (PASS / FAIL / BLOCKED), steps, actual vs expected when not PASS, and any captured screenshot inline, e.g. ![TC-05](TC-05-empty-email-error.png). Mark unexecuted cases NOT_RUN, not PASS. Retain the verified locator inventory and application quirks. Report functional findings only; do not start a separate out-of-scope investigation.


Expected Output
- Selected mode and exploratory execution status, including NOT_RUN cases
- FAST: failure/blocker screenshots only; AUDIT: one screenshot per executed case
- Inventory of stable selectors, reliable locators, and application quirks
```




---




## ⚙️ STEP 4: Generate Automation Scripts




### Prompt
```text
Now generate automated test scripts using the playwright-test-generator agent.


Please review:
1. Test plan from: specs/test-plan.md
2. Exploratory testing results from Step 3 (verified locators, state resets, UI behaviors)


Use one generator pass for this suite of at most 8 cases, writing one file per describe group where appropriate. Generate from verified discovery/exploration evidence and existing helpers; do not replay known flows. Reopen the browser only for a specific unresolved interaction, and record what was resolved.


Constraints:
1. Atomic Tests:
  - Each test() verifies ONE behavior or assertion.
  - Keep test bodies short (about 5-10 lines of functional code).
  - Never chain user journeys into one test.
  - Data-driven rules: loop over rows to declare separate, uniquely named test() cases, one primary outcome per row; do not use test.each.
  - Do not generate tests whose only assertion is that a single element is visible. Each test checks a behavior that a user would notice if it broke. If a planned case is only a visibility check, merge it into the case that uses that element, or drop it.
  - Use test.describe() to group related tests.
  - Interaction budget: at most 5 clicks in each test body. Fills, typing, key presses, selects, hovers, navigations, and assertions do not count. If a test needs more than 5 clicks, split it.
  - No duplicated flows: before writing a test, check tests/e2e/support/ for an existing helper. Reuse it. Put any flow used by two or more tests into a named helper in tests/e2e/support/ (the existing openEmailStep and openPasswordStep helpers are the model). Do not copy flow steps between test files.
2. Target Browser: Chrome only (channel: 'chrome'). Do NOT configure WebKit or Firefox.
3. Output Directory: tests/e2e/
4. Auth Setup: reuse or add an auth setup project that logs in once per invocation as the basic user and saves storageState to playwright/.auth/user.json. Logged-out tests use no storage state. Logged-in tests depend on setup and use the saved state. A case explicitly verifying login may use the UI; other logged-in tests must not. Isolate server-session-invalidating cases as specified in the execution rules.
5. Selectors: page.getByRole(), page.getByTestId(), explicit IDs, semantic attributes. No absolute XPaths.
6. Waits: web-first assertions only (await expect(locator).toBeVisible()). No page.waitForTimeout.
7. Hooks: beforeEach for shared navigation and setup.
8. Screenshots: no custom afterEach screenshot hooks, no page.screenshot({ path }). Failure screenshots come from screenshot: 'only-on-failure' in playwright.config.ts. Do not add screenshots to passing tests.
9. Config: playwright.config.ts targets Chrome only, with workers: 10 for local runs.


After generating, run the initial full suite exactly once:
npx playwright test --project=chromium --workers=10 --retries=0
Retain the exit result, per-case outcomes, errors, artifact paths, and elapsed time for Step 5. A failing run is valid evidence, not a reason to repeat the suite in this step. Do not run a wrong-password case if the run-wide allowance was already consumed.


Expected Output
- Test files under tests/e2e/, one per describe group
- Chrome-only configuration with the auth setup project
- Initial execution log, pass/fail/blocked results, artifact paths, and elapsed time
```




---




## 🔧 STEP 5: Execute and Heal Automation Tests




### Prompt
```text
Consume the initial execution results from Step 4. Use the playwright-test-healer agent only for failures that need an automation repair.


Target execution environment: Google Chrome only.
Do not start another initial full run. If Step 4 was not executed, perform the single initial run specified there and record it as such.
Target test directory: tests/e2e/


Follow this bounded healing procedure:
1. Read the existing errors, screenshots, and traces. If the initial run passed, skip healing and proceed directly to the report.
2. Group failures by root cause. Use one healer pass for this small suite. Distinguish automation defects from application failures and environment blockers before editing. Do not spend repair attempts on an evidenced application defect or weaken assertions to match broken behavior.
3. Isolate fixes to the failing step or assertion:
  - Diagnose the root cause: selector shift, timing or hydration issue, or a true application defect.
  - Keep tests small. No multi-branch fallback logic, no long delays to force a pass.
  - Healing must not push a test above 5 interactions and must not copy a flow into a second test. Fix the shared helper in tests/e2e/support/ instead.
  - Diagnose from the failure screenshot and error already attached to the result. Take no extra screenshots while healing.
  - HEALING LIMIT: at most 2 repair attempts per root cause; no individual case receives more than 2 attempts.
  - Keep each repair local to the failing locator, wait, or evidenced setup defect. Then rerun only affected cases using file/title filters or --last-failed when its saved results match the intended selection. Disable runner retries with --retries=0 so they do not multiply attempts.
  - Never rerun a consumed wrong-password case, including via --last-failed or a broad file selection.
  - If a shared helper changes, include all its affected consumers, even previously passing ones. A full rerun is justified only if the change affects the whole suite, not merely for reassurance.
  - ESCAPE CONDITION: after attempt 2, stop. Mark CONFIRMED_BUG only with application-defect evidence, BLOCKED_ENVIRONMENT with environment evidence, otherwise UNRESOLVED. Exhausting attempts is not proof of an application bug.
  - Fix a shared root cause once rather than repairing the same selector separately in several tests. Let auth dependencies rerun when fresh state is required; do not reuse invalid or expired state just to save time.
4. Report:
  - Initial pass/fail count
  - Healed tests with the applied fixes
  - Latest verified outcome per case, combining unchanged initial results with affected-test reruns; do not imply a fresh full run occurred
  - Unhealed tests flagged as confirmed defects, environment blockers, or unresolved failures


Expected Output
- All tests in tests/e2e/ executed on Chrome
- At most 2 repair attempts per root cause and per test case
- Healed scripts saved in tests/e2e/
- Breakdown of passing tests, confirmed defects, blockers, and unresolved failures
```




---




## 📊 STEP 6: Create Test Report




### ⚠️ CRITICAL: Single Master Report Requirement

**Generate ONE comprehensive master report ONLY. Store it in `test-results/MASTER-QA-REPORT.md`**

Do NOT create multiple separate files. All information in one file: `test-results/MASTER-QA-REPORT.md`

### Report Header Format

```markdown
# [Project Name] - Master QA Execution Report

**Report Generated:** YYYY-MM-DD
**Status:** [✅ PRODUCTION READY / ⚠️ ISSUES FOUND]
**Risk Level:** [HIGH/MEDIUM/LOW or "Assumed"]
**Total Workflow Execution Time:** [HH:MM:SS] (initial prompt to report completion)
**Test Environment:** [staging/production]
```


### Prompt
```text
Compile a comprehensive test report from all workflow steps (1-6).

Compile results from:
- Steps 1-3: story analysis, test plan, discovery findings
- Step 4: generated scripts, initial run results
- Step 5: healing logs, final outcomes
- All timing data

SAVE AS ONE FILE ONLY: test-results/MASTER-QA-REPORT.md

Sections (in order):

1. HEADER (use exact format above)

2. EXECUTIVE SUMMARY
   - Status: PRODUCTION READY or ISSUES FOUND (clear yes/no)
   - Execution mode: FAST E2E or AUDIT
   - Test results: X% pass rate (M/M tests passing)
   - Defects: Number of app bugs and automation bugs found
   - Acceptance criteria: Which are fully covered, which are gaps
   - Production readiness: Single clear statement (YES/NO + reason)

3. HOW TO RUN TESTS (3 commands max)
   - npm install
   - Set environment variables
   - npx playwright test command

4. WORKFLOW STEPS SUMMARY (1 paragraph each)
   - Step 1: Story risk and acceptance criteria
   - Step 2: Test plan (# scenarios, # test cases, test categories used)
   - Step 3: Discovery gaps (what was resolved, how)
   - Step 4: Automation (files created, initial pass rate)
   - Step 5: Healing (failures found, fixes applied, final pass rate)
   - Step 6: Report completed

5. TEST COVERAGE
   - All acceptance criteria and their status (covered / gap)
   - Test categories used: Happy path, Validation, Boundary, Session, Recovery, Keyboard
   - Total: X scenarios mapped to Y test cases (TC-01 through TC-0N)

6. TEST EXECUTION RESULTS
   - Initial run: Pass/fail count and duration
   - Healing: Root causes found, fixes applied per test
   - Final run: Pass/fail count and duration
   - Total time for full suite with 10 workers
   - Average time per test

7. DEFECTS & FINDINGS
   - Application bugs (severity, title, steps to reproduce, status)
   - Test failures (automation defects found and healed)
   - Known limitations or quirks discovered
   - If no bugs: state "Zero application defects found in tested scenarios"

8. PRODUCTION READINESS
   - Go/No-Go decision with explicit reasoning
   - Prerequisites before deployment (e.g., specific Chrome version, Node version, .env setup)
   - Deployment checklist: (test locally? Run in CI? Manual smoke test in prod?)
   - Rollback plan if feature breaks in production

9. QUICK REFERENCE
   - Commands to run, debug, view results
   - Where to find artifacts (screenshots, videos)

Expected Output:
- One file at: test-results/MASTER-QA-REPORT.md
- Clear, actionable report for: developers, QA leads, product team
- Answers all 11 critical questions (see below)
- No guessing on production readiness - explicit YES or NO

Critical Questions Report Must Answer:
  1. What is the status? → PRODUCTION READY or ISSUES FOUND
  2. What was tested? → X acceptance criteria, Y test scenarios
  3. How many tests? → M automated test cases
  4. Pass rate? → X% (M/M tests passing)
  5. Bugs found? → X app defects, Y automation defects
  6. Ready for production? → YES/NO with reason
  7. Exploratory findings? → List key behaviors/quirks discovered
  8. Test execution time? → Total suite time and per-test average
  9. How to run? → 3 simple commands
  10. Known issues? → List any limitations or env requirements
  11. Total workflow time? → From initial prompt to report done
```
