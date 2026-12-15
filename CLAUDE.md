# Project rules for AI agents

This file is read automatically by Claude Code. It is the "definition of done" for any test
an agent writes. Humans follow the same rules — see docs/TEST_STRATEGY.md.

## Stack
Playwright + TypeScript (strict). App under test: Restful Booker Platform (`BASE_URL`).
API docs: the app's source is the spec — validation rules live in its Java models.

## Where things go
- `src/api/` — `BookerApi` client + zod schemas. Every response body is parsed with a schema.
- `src/pages/` — page objects; reusable parts in `src/pages/components/`.
- `src/fixtures/index.ts` — the ONLY place page objects and API clients are created.
- `src/data/factories.ts` — test data builders. Never hardcode emails, names or ids.
- `tests/api | e2e | a11y | visual` — specs, one feature per file.

## Rules (a reviewer agent checks every one)
1. Import `test` and `expect` from `src/fixtures`, never from `@playwright/test`.
2. Locators, in order: `getByRole` → `getByLabel` → `getByText` → `getByTestId`.
   CSS/id only with a comment explaining why (usually: a missing label = an a11y finding).
3. Web-first assertions only: `await expect(locator).toBeVisible()`.
   No `waitForTimeout`, no `force: true`, no `expect(await locator.isVisible())`.
4. Every test is independent: creates its own data through the API fixtures
   (`createRoom`, `cleanupRoomNamed`) and never depends on another test or existing data.
5. Data setup goes through the API; only the behaviour under test goes through the UI.
6. Assertions live in tests, not in page objects (API client helpers may assert success).
7. Structure each test as Arrange / Act / Assert, separated by blank lines.
8. Tag tests: `@smoke` for the critical path (keep it under 3 minutes total), plus area tags.
9. Name tests by behaviour: "guest can send a message", not "test contact form 1".
10. No secrets in code — use `env` from `src/utils/env.ts`.

## Workflow for a new test
Use `/new-test <scenario>`. Before saying "done":
- `npm run check` passes (typecheck + lint);
- the test passes 3 times in a row: `npx playwright test <file> --repeat-each=3`;
- the test FAILS when the behaviour is broken (change an expected value and check);
- the `test-reviewer` agent has no blocking comments.

## Never
- Never weaken an assertion or add `test.skip` / retries to make a test green.
- Never delete or edit a test you were not asked to change.
- Never run load tests with a profile other than `smoke` against the public demo.
