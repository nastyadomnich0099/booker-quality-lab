# AI-assisted test development

AI agents write first drafts and explore fast. Quality comes from rules, independent review and
checks that do not trust the agent. This repository is set up so that Claude Code follows that
process: small agents with narrow jobs and minimal rights, and orchestrating commands that
connect them.

## Pieces
| File | Role |
| --- | --- |
| `CLAUDE.md` | Project rules and definition of done — read by every agent session |
| `.mcp.json` | Two Playwright MCP servers: `playwright` and `playwright-a11y` (`--isolated`). Each has its own browser, so two agents can drive a browser in parallel without interfering |
| `scripts/axe-scan.mjs` | One-off axe scan of a page → JSON (same WCAG tags as the tests) |
| `reports/last-run.json` | JSON report of the last local run (input for `/triage`, git-ignored) |
| `.claude/commands/new-test.md` | `/new-test <scenario>` — sequential: explore → write → verify → review |
| `.claude/commands/audit.md` | `/audit <page or feature>` — parallel: UI + API + a11y audit → one table → human decides |
| `.claude/commands/triage.md` | `/triage` — group the failures of the last run, analyse the groups in parallel |

## Agents
| Agent | Job | Tools | Changes files? | Used by |
| --- | --- | --- | --- | --- |
| `explorer` | Walks a feature in a real browser; returns a test plan with real locators + findings | Read, Grep, Glob, `playwright` MCP (navigate, snapshot, click, type, …) | No | `/new-test`, `/audit` |
| `api-prober` | Probes the API with curl: boundaries, auth, wrong ids, blank/whitespace values, wrong types | Bash (curl), Read, Grep, Glob | No (temp files only in `/tmp`) | `/audit` |
| `a11y-auditor` | axe scan + keyboard-only walkthrough + accessibility tree + reflow | Bash (`axe-scan.mjs` only), Read, Grep, Glob, `playwright-a11y` MCP | No | `/audit` |
| `test-writer` | Writes tests from an approved plan, following CLAUDE.md | Read, Write, Edit, Grep, Glob, Bash | Yes — specs, page objects, fixtures, factories | `/new-test` |
| `test-reviewer` | Reviews tests against CLAUDE.md; APPROVE / CHANGES REQUESTED | Read, Grep, Glob | No | `/new-test` |
| `failure-analyst` | Root cause of a failure: product bug / test bug / flaky / environment | Read, Grep, Glob, Bash | No (reruns into `/tmp/rca/…`) | `/new-test`, `/triage` |

explorer, api-prober and a11y-auditor return **the same findings table**
(`# | Candidate | Area | Steps / request | Expected | Actual | Evidence | Severity`) with the same
rules for Area names and Severity. That is what lets `/audit` merge their results and remove
duplicates reliably.

## Orchestration patterns

### 1. Sequential — `/new-test`
Each step needs the previous one's output. Writing, checking and reviewing are done by different
actors.
```mermaid
flowchart LR
    A[Scenario] --> B[explorer<br/>test plan + findings]
    B --> C{Human approves<br/>the plan}
    C -- changes --> B
    C -- approved --> D[test-writer<br/>writes tests]
    D --> E{Orchestrator checks:<br/>check + lint<br/>3 runs in a row<br/>fails when broken?}
    E -- fails --> F[failure-analyst]
    F --> D
    E -- passes --> G[test-reviewer]
    G -- blocking comments --> D
    G -- approved --> H[Human review<br/>pull request]
```

### 2. Parallel — `/audit`
Three independent views of the same feature run at the same time, then one merge step.
Nothing reaches `docs/FINDINGS.md` until the human decides.
```mermaid
flowchart LR
    A[Page or feature] --> B[explorer<br/>UI behaviour]
    A --> C[api-prober<br/>API behaviour]
    A --> D[a11y-auditor<br/>axe + keyboard + a11y tree]
    B --> E[Merge + deduplicate<br/>same Area + same behaviour = one row<br/>mark already-known]
    C --> E
    D --> E
    E --> F{Human decides<br/>per candidate}
    F -- confirmed --> G[docs/FINDINGS.md]
    F -- every decision --> H[docs/audits/date-feature.md]
```

### 3. Triage — `/triage`
Fan-out over failure groups, fan-in into one report. Grouping first means one analyst per root
cause instead of one per red test.
```mermaid
flowchart LR
    A[reports/last-run.json] --> B[Unexpected failures only<br/>test.fail listed separately]
    B --> C[Group by probable cause:<br/>same test across browsers,<br/>same normalised error,<br/>same locator]
    C --> D1[failure-analyst<br/>group 1]
    C --> D2[failure-analyst<br/>group 2]
    C --> D3[failure-analyst<br/>group N ≤ 5 at once]
    D1 --> E[One report:<br/>classification, proof,<br/>fix or bug report]
    D2 --> E
    D3 --> E
    E --> F{Human chooses<br/>fixes to apply}
```

## Principles
- **An agent does not check its own work.** test-writer writes; the orchestrator runs the checks
  (3 runs, "fails when broken"); test-reviewer reviews with its own instructions and read-only
  tools. An agent asked to confirm its own result tends to confirm it.
- **Parallel only what is independent.** The audit agents look at different layers and use
  different browsers (`playwright` vs `playwright-a11y`). Parallel failure-analysts write to their
  own `--output /tmp/rca/<group>` folders with `--reporter=list`, so they never overwrite each other or the original
  evidence. At most 5 at once — the demo is shared and public.
- **A human confirms bugs.** Agents produce *candidates* with evidence. Only the human moves a
  candidate into `docs/FINDINGS.md`, and every decision (including rejections and the reason) is
  kept in `docs/audits/`.
- **Minimal rights.** Explorers and reviewers cannot write files. Only test-writer can edit, and
  only test code. Caveat: an agent's tool list cannot narrow Bash to one command, so for
  api-prober ("curl only") and a11y-auditor ("axe-scan.mjs only") that limit is an instruction,
  not an enforcement; they have no Write/Edit tools.
- **Machine checks before opinions.** Lint rules catch the most common AI mistakes (missing
  `await`, `waitForTimeout`, `force: true`, conditionals in tests) before any review.
- **No green at any price.** Agents never add retries, skips or weaker assertions. A known
  product defect gets `test.fail()` with its FINDINGS id.
- **Human stays the owner.** Every change still goes through a pull request.

## Also worth trying
Playwright ships its own test agents (planner, generator, healer):
`npx playwright init-agents --loop=claude`. Compare them with the custom agents here and
record what worked better.

## Example sessions
```
> /new-test admin deletes a room and it disappears from the public home page
> /audit admin rooms
> /triage
```
Record what the agents produced and what you changed in review — a short "before / after"
here shows how you work with AI better than any claim in a CV.
