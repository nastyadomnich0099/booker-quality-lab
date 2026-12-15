# Test strategy — Restful Booker Platform

## Scope
| In scope | Out of scope |
| --- | --- |
| Guest: home page, contact form | Booking calendar edge cases (next iteration) |
| Admin: login, rooms management | Branding and report pages |
| REST API: auth, rooms, messages | Security testing beyond auth and access control |
| Accessibility (WCAG 2.2 AA) | Native mobile apps |
| Visual regression of key components | |
| Performance smoke of the guest journey | |

## Risks and priorities (risk-based testing)
| Area | Impact if broken | Likelihood | Priority | Covered by |
| --- | --- | --- | --- | --- |
| Admin auth & access control | High — data can be changed by anyone | Medium | P1 | API + UI |
| Contact form (only way guests reach the hotel) | High — lost customers | Medium | P1 | API boundaries + UI + a11y |
| Room management | Medium | Medium | P2 | API + UI |
| Accessibility of public pages | High — legal (European Accessibility Act), excludes users | High | P1 | axe + manual checklist |
| Performance of room list | Medium | Low | P3 | k6 |

## Test levels (the pyramid)
- **API tests** — most of the logic: validation boundaries, access control, contracts (zod schemas). Fast, no browser.
- **UI end-to-end** — only critical user journeys; data is prepared through the API.
- **Accessibility** — automated axe scans of key pages and states + manual checklist (docs/A11Y_CHECKLIST.md).
- **Visual** — key components only, compared inside Docker for stable rendering.
- **Performance** — k6 smoke profile on the demo; load/stress profiles only on a local instance.

## Techniques
- Boundary value analysis — message field lengths (tests/api/messages.api.spec.ts).
- Equivalence partitioning — invalid credentials and invalid room data (data-driven tests).
- State-based checks — error and success states of forms, scanned for accessibility too.
- Exploratory sessions with charters, results recorded in docs/FINDINGS.md.

## Entry / exit criteria
- **Merge to main:** typecheck + lint green, `@smoke` suite green (under 3 minutes).
- **Release ready:** full regression green in all browsers, no new critical/serious axe violations,
  no open P1 defects, k6 thresholds met (p95 < 800 ms for room list, error rate < 1%).

## Test data
Every test creates its own data through API fixtures and removes it afterwards.
Unique values come from `src/data/factories.ts`, so tests run in parallel safely.

## Flaky test policy
Retries (2, CI only) are a safety net, not a fix. A test that passes on retry is reported as flaky
in the HTML report, investigated (failure-analyst agent) and fixed or quarantined with a ticket.

## Metrics
Pass rate per run, flaky rate, suite duration, defects found per level, a11y violations by impact.
