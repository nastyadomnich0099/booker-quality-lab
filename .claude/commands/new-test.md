---
description: Orchestrates agents to turn a scenario into a reviewed, stable Playwright test.
argument-hint: <scenario in plain words, e.g. "guest books a room for two nights">
---

Create an automated test for this scenario: $ARGUMENTS

You are the orchestrator. Follow the steps in order and do not skip the checks.

1. **Explore (Playwright MCP).** Open the app in the browser with the Playwright MCP tools,
   walk through the scenario as a user and note the real roles, labels and texts from the
   accessibility snapshot. Do not guess locators. Note any element without an accessible name —
   that is an accessibility finding for docs/FINDINGS.md.

2. **Plan.** Write a short test plan: the happy path, 2–3 negative or boundary cases, the data
   each case needs, and what goes through the API vs the UI. Show the plan before coding.

3. **Generate.** Write the tests following every rule in CLAUDE.md. Reuse existing page objects,
   fixtures and factories; extend them instead of duplicating.

4. **Verify.**
   - `npm run check`
   - `npx playwright test <new file> --repeat-each=3`
   - Break one expected value on purpose, confirm the test fails, then revert.
   If something fails, delegate to the **failure-analyst** agent and apply its fix.

5. **Review.** Delegate to the **test-reviewer** agent. Fix every blocking comment and run
   step 4 again.

6. **Report.** Summarise: files changed, tests added, evidence that they are stable, any
   product or accessibility findings.
