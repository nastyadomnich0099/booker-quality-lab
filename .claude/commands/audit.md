---
description: Parallel exploratory audit of a page or feature (UI, API, accessibility) → one deduplicated table of bug candidates for the user to confirm.
argument-hint: <page or feature, e.g. "admin rooms" or "contact form">
---

Audit this page or feature: $ARGUMENTS

You are the orchestrator. You do not explore yourself — the agents do. You merge, deduplicate
and ask. Nothing is written to `docs/FINDINGS.md` without the user's explicit confirmation.

## 1. Run three agents in parallel
Send ONE message with three Agent calls (they are independent; explorer and a11y-auditor use
separate browsers — `playwright` and `playwright-a11y` MCP servers):

- **explorer** — "Explore <feature>. Return the Findings table (a test plan is optional here)."
- **api-prober** — "Probe the API endpoints used by <feature>." Name the endpoints if you know
  them from `src/api/BookerApi.ts`; otherwise let the agent find them.
- **a11y-auditor** — "Audit <page(s) of the feature>." Say whether `--admin` is needed.

All three return the same table:
`| # | Candidate | Area | Steps / request | Expected | Actual | Evidence | Severity |`
If an agent fails or returns a different format, say so in the report; do not invent its rows.

## 2. Merge and deduplicate
Build one table. Two rows are the same candidate when they describe the same defect in the same
place: same normalised Area (UI component, or METHOD + path) AND the same underlying behaviour —
e.g. "blank room name accepted" from the UI (explorer) and `POST /api/room` with `"   "`
(api-prober) is ONE candidate with two sources. When merging, keep all evidence, keep the
higher severity, and list all sources.

Then compare with `docs/FINDINGS.md` and `KNOWN_ISSUES` in `src/utils/a11y.ts`: a candidate that
is already recorded is marked `known (ID)` and goes to a separate "Already known" list — unless
the agents found something new about it (another element, worse impact), then say what is new.

## 3. Show the table and ask
Output (in the user's language):

| # | Candidate | Area | Evidence | Severity | Sources |
|---|---|---|---|---|---|

followed by the full steps / expected / actual for each row, the "Already known" list, and
what the agents could not cover. Then ask the user, for each candidate: **confirm**,
**confirm as "To verify"**, **reject** (with a reason), or **needs more evidence**. Stop and wait.

## 4. After the user answers
Only for the candidates the user confirmed:
1. Add them to `docs/FINDINGS.md` — next free id (`A11Y-nn` for accessibility, `BUG-nn` for
   everything else), a row in the summary table, and a section in the existing style (steps,
   expected, actual, impact, fix, evidence). Status as the user said.
2. Save the audit record to `docs/audits/<YYYY-MM-DD>-<feature-slug>.md` (create the folder if
   needed; if the file exists, add `-2`, `-3`):
   - feature, date, agents run, what each could not cover;
   - the full merged table, with a **Decision** column (confirmed as ID / To verify as ID /
     rejected: reason / needs more evidence) — exactly as the user decided;
   - the "Already known" list.
3. Show the diff summary. Do not commit unless the user asks.
