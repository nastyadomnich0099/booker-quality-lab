# AI-assisted test development

AI agents write first drafts fast. Quality comes from rules, independent review and checks
that do not trust the agent. This repository is set up so that Claude Code follows that process.

## Pieces
| File | Role |
| --- | --- |
| `CLAUDE.md` | Project rules and definition of done — read by every agent session |
| `.mcp.json` | Playwright MCP server: the agent drives a real browser and reads the accessibility tree, so locators come from the real page, not from guessing |
| `.claude/commands/new-test.md` | `/new-test` — the orchestrator: explore → plan → generate → verify → review |
| `.claude/agents/test-reviewer.md` | Read-only reviewer sub-agent: checks tests against the rules |
| `.claude/agents/failure-analyst.md` | RCA sub-agent: classifies failures (product bug / test bug / flaky / environment) |

## Flow of `/new-test`
```mermaid
flowchart LR
    A[Scenario in plain words] --> B[Explore app<br/>Playwright MCP]
    B --> C[Test plan]
    C --> D[Generate tests]
    D --> E{typecheck + lint<br/>3 runs in a row<br/>fails when broken?}
    E -- fails --> F[failure-analyst<br/>sub-agent]
    F --> D
    E -- passes --> G[test-reviewer<br/>sub-agent]
    G -- changes requested --> D
    G -- approved --> H[Human review<br/>pull request]
```

## Why it is built this way
- **The generator does not grade itself.** Review is done by a separate agent with its own
  instructions and read-only tools.
- **Machine checks before opinions.** Lint rules catch the most common AI mistakes
  (missing `await`, `waitForTimeout`, `force: true`) before any review.
- **"Fails when broken" check.** A generated test that passes even when the feature is broken
  is worse than no test. The orchestrator breaks an expected value on purpose to prove the test works.
- **No green at any price.** Agents are forbidden to add retries, skips or weaker assertions to make
  a test pass.
- **Human stays the owner.** Every change still goes through a pull request.

## Also worth trying
Playwright ships its own test agents (planner, generator, healer):
`npx playwright init-agents --loop=claude`. Compare them with the custom agents here and
record what worked better — that comparison is a good interview story.

## Example session
```
> /new-test admin deletes a room and it disappears from the public home page
```
Record what the agent produced and what you changed in review — a short "before / after"
in this file shows how you work with AI better than any claim in a CV.
