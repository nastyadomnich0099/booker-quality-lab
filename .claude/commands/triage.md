---
description: Triage the last Playwright run — group failures by probable cause, run failure-analyst on each group in parallel, return one report.
argument-hint: (optional) path to a JSON report; default reports/last-run.json
---

Triage the failures of the last Playwright run. Report to use (empty = default): $ARGUMENTS

You are the orchestrator. You do not change any files — fixes are proposed, not applied.

## 1. Read the report
- Default source: `reports/last-run.json` (JSON reporter, written by every local run).
  If it is missing, extract the report embedded in `playwright-report/index.html` (a base64 zip)
  and say that you did so. If neither exists, ask the user to run the tests first.
- Take only **unexpected** results (`status` failed/timedOut and not `expectedStatus: failed`).
  Tests marked `test.fail()` that failed as expected are NOT failures — list them separately.
- For each failure keep: project, file, title, error message, failed step / locator, retry count,
  attachments path in `test-results/`.

## 2. Group by probable cause
Put failures in one group when:
- it is the same test in different projects (browsers), or
- the normalised error is the same (remove numbers, durations, ids, dates, paths), or
- the same locator / page object call failed.
Keep a group small enough for one analyst (≤ 5 tests). Show the groups to the user as a short
table (group, tests, shared error) before going on.

## 3. Analyse in parallel
Send ONE message with one **failure-analyst** Agent call per group (at most 5 at once — this is a
shared public demo; run the rest in a second wave). Each prompt contains: the tests in the group,
the original error text, the path to the original artifacts, and the instruction to rerun into
its own folder with `--reporter=list --output /tmp/rca/<group-id>` (so the original report survives).

## 4. Report
In the user's language:

| Group | Tests (projects) | Classification | Root cause | Fix |
|---|---|---|---|---|

Classification is one of PRODUCT BUG / TEST BUG / FLAKY TEST / ENVIRONMENT, with the run
statistics as proof (e.g. "5/5 failed with --workers=1"). Then: proposed diffs for test bugs,
ready bug reports for product bugs, the expected `test.fail()` list, and anything that could
not be reproduced. If two analysts contradict each other, say so — do not pick silently.
Ask the user which fixes to apply.
