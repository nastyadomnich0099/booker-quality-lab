---
description: Orchestrates agents to turn a scenario into a reviewed, stable Playwright test.
argument-hint: <scenario in plain words, e.g. "guest books a room for two nights">
---

Create an automated test for this scenario: $ARGUMENTS

You are the orchestrator. You delegate the writing and the review, and you run the checks
yourself — an agent never grades its own work. Follow the steps in order; do not skip checks.

1. **Explore → plan.** Delegate to the **explorer** agent: the scenario, and the request to
   return a test plan (happy path, 2–3 negative or boundary cases, data via API vs UI, real
   locators, page objects / fixtures to reuse) plus any findings.

2. **Approve the plan.** Show the plan and the findings to the user and wait for approval or
   changes. Do not write any code before that.

3. **Write.** Delegate to the **test-writer** agent with the approved plan (verbatim) and the
   explorer's locator notes.

4. **Verify (you, not the writer).**
   - `npm run check`
   - `npx playwright test <new or changed files> --repeat-each=3`
   - Break one expected value on purpose, confirm the test fails, then revert. Repeat for
     each new test.
   If something fails, delegate to the **failure-analyst** agent (with `--reporter=list --output /tmp/rca/<name>`),
   then send its fix back to **test-writer** and repeat step 4.

5. **Review.** Delegate to the **test-reviewer** agent with the list of changed files. Send every
   blocking comment back to **test-writer**, then repeat steps 4 and 5 until there are no
   blocking comments.

6. **Report.** Files changed, tests added (name → plan case), evidence of stability
   (3 runs, "fails when broken" results), review verdict, product / accessibility findings.
   Findings go to `docs/FINDINGS.md` only after the user confirms them.
