git branch -M main# Booker Quality Lab

Test automation portfolio for [Restful Booker Platform](https://automationintesting.online) —
a demo hotel booking app built for testers.

It shows how I build a test framework end to end: strategy, API and UI automation,
accessibility, visual and performance testing, CI/CD, and an AI-agent workflow with guardrails.

**Stack:** Playwright · TypeScript (strict) · zod · axe-core · k6 · GitHub Actions · Docker · Claude Code + Playwright MCP

## What is inside
| Area | Where | Highlights |
| --- | --- | --- |
| Test strategy | [docs/TEST_STRATEGY.md](docs/TEST_STRATEGY.md) | Risk-based priorities, pyramid, entry/exit criteria, flaky policy |
| API tests | `tests/api` | Contract validation with zod, boundary value analysis, access control, data-driven negative cases |
| UI tests | `tests/e2e` | Page objects + components, fixtures, data prepared through the API, session reuse |
| Accessibility | `tests/a11y`, [checklist](docs/A11Y_CHECKLIST.md) | axe WCAG 2.2 AA scans incl. error states, keyboard-only test, known defects locked by `test.fail()` |
| Findings | [docs/FINDINGS.md](docs/FINDINGS.md) | Accessibility defects with steps, impact and fix |
| Visual | `tests/visual` | Component screenshots compared inside Docker |
| Performance | `perf/rooms-load.js` | k6 smoke / load / stress profiles, percentile thresholds |
| CI/CD | `.github/workflows/tests.yml` | Lint gate → smoke on PR → sharded regression → merged report on GitHub Pages |
| AI workflow | [docs/AI_WORKFLOW.md](docs/AI_WORKFLOW.md) | `/new-test` orchestrator, reviewer and RCA sub-agents, Playwright MCP |

## Design decisions
- **Fixtures, not `beforeEach`.** Page objects and API clients are injected; setup and cleanup live in one place.
- **API for setup, UI for behaviour.** A UI test about the room list does not click through room creation.
- **Every test owns its data** (`createRoom` fixture deletes what it created, even on failure) — tests run fully parallel.
- **Locators reflect accessibility.** `getByRole` / `getByLabel` first. Where the app has no label, the fallback is commented and the gap is logged as a finding.
- **Schemas over status codes.** `200 OK` with a broken body is still a bug.
- **Static checks are part of testing.** ESLint rules ban `waitForTimeout`, `force: true` and floating promises — the linter caught a missing `await` on `toBeOK()` in this very project.
- **Load testing etiquette.** Only a light smoke profile ever runs against the shared public demo.

## Run it
```bash
npm ci
npx playwright install --with-deps
cp .env.example .env

npm run test:smoke     # critical path, ~1 min
npm run test:api       # API only, no browser
npm test               # everything
npm run report         # open the HTML report
npm run check          # typecheck + lint
```

Visual baselines must be created in Docker (stable fonts and rendering):
```bash
npm run visual:update  # then commit tests/visual/*-snapshots
```

Performance (needs Docker):
```bash
npm run perf:smoke                                   # light, safe for the public demo
BASE_URL=http://localhost PROFILE=load npm run perf:smoke   # only against your own instance
```

Your own instance of the app:
```bash
git clone https://github.com/mwinteringham/restful-booker-platform
cd restful-booker-platform && docker compose up
# then BASE_URL=http://localhost in .env
```

## CI setup
Repository → Settings → Secrets and variables → Actions:
- secrets `ADMIN_USERNAME`, `ADMIN_PASSWORD`
- optional variable `BASE_URL`

Settings → Pages → Source: **GitHub Actions** (for the published report).

## Project structure
```
src/
  api/          BookerApi client + zod schemas
  pages/        page objects; components/ for reusable parts
  fixtures/     test.extend: pages, API clients, data with cleanup
  data/         test data factories
  utils/        env config, axe helper
tests/
  auth.setup.ts one API login, session reused by admin tests
  api/ e2e/ a11y/ visual/
perf/           k6 scenarios
docs/           strategy, findings, a11y checklist, AI workflow
.claude/        sub-agents and the /new-test orchestrator
```
