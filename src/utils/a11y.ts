import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';

export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Known, already-reported violations: axe rule id → ticket.
 * A known issue does not fail the build, but it stays visible in the report.
 * Anything new and serious fails the test — so regressions are caught, and
 * the list is a conscious decision, not a silent `exclude`.
 */
export const KNOWN_ISSUES: Record<string, string> = {
  // 'color-contrast': 'A11Y-05 — low contrast in footer links',
};

export async function scanPage(page: Page, testInfo: TestInfo) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  // Full results are attached to the HTML report for manual review.
  await testInfo.attach('axe-results.json', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const blocking = results.violations.filter(
    (v) => (v.impact === 'serious' || v.impact === 'critical') && !(v.id in KNOWN_ISSUES),
  );

  // Readable summary instead of a huge object diff when the test fails.
  return blocking.map((v) => `${v.impact}: ${v.id} — ${v.help} (${v.nodes.length} element(s))`);
}
