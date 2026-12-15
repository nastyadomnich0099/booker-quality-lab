import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';

export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

type KnownIssue = {
  /** axe rule id. */
  rule: string;
  /**
   * Stable CSS selector of the affected element. A violation node is "known" only if the
   * element axe reports matches it — so the same rule on any other element still fails.
   * Do not copy axe's own targets: they can be positional (`:nth-child`) or contain data
   * (`input[value="15/12/2026"]`) and break the next day.
   */
  selector: string;
  /** Finding id in docs/FINDINGS.md. */
  finding: string;
};

/**
 * Known, already-reported violations, scoped to "rule + element".
 * A known issue does not fail the build, but it stays visible in the report (annotations
 * + the full axe-results.json attachment). Anything new and serious fails the test —
 * a new rule, or a known rule on a new element.
 * If an entry's element is on the page but no longer violates its rule, the scan adds a
 * "possibly fixed" annotation: verify the fix and remove the entry.
 */
export const KNOWN_ISSUES: KnownIssue[] = [
  { rule: 'label', selector: '#description', finding: 'A11Y-01' },

  { rule: 'label', selector: '#roomName', finding: 'A11Y-02' },
  { rule: 'label', selector: '#roomPrice', finding: 'A11Y-02' },
  { rule: 'select-name', selector: '#type', finding: 'A11Y-02' },
  { rule: 'select-name', selector: '#accessible', finding: 'A11Y-02' },

  {
    rule: 'color-contrast',
    selector: 'footer small > a[href="http://www.mwtestconsultancy.co.uk"]',
    finding: 'A11Y-05',
  },
  { rule: 'color-contrast', selector: 'footer small > a[href="/cookie"]', finding: 'A11Y-05' },
  { rule: 'color-contrast', selector: 'footer small > a[href="/privacy"]', finding: 'A11Y-05' },
  { rule: 'color-contrast', selector: 'footer small > a[href="/admin"]', finding: 'A11Y-05' },

  {
    rule: 'link-name',
    selector: 'footer a.rounded-circle:has(> i.bi-facebook)',
    finding: 'A11Y-06',
  },
  {
    rule: 'link-name',
    selector: 'footer a.rounded-circle:has(> i.bi-instagram)',
    finding: 'A11Y-06',
  },
  {
    rule: 'link-name',
    selector: 'footer a.rounded-circle:has(> i.bi-twitter)',
    finding: 'A11Y-06',
  },

  {
    rule: 'label',
    selector: '#booking .react-datepicker__input-container > input',
    finding: 'A11Y-07',
  },

  { rule: 'color-contrast', selector: 'nav.navbar button.btn-outline-danger', finding: 'A11Y-08' },
  // Data-dependent: only present when a room without features exists.
  { rule: 'color-contrast', selector: '#details > span', finding: 'A11Y-08' },
];

/** Returns the known issue whose rule matches and whose selector matches the reported element. */
async function findKnownIssue(
  page: Page,
  rule: string,
  target: unknown[],
): Promise<KnownIssue | undefined> {
  const candidates = KNOWN_ISSUES.filter((k) => k.rule === rule);
  // Elements inside iframes / shadow DOM have a multi-part target: never treat them as known.
  const [selector] = target;
  if (candidates.length === 0 || target.length !== 1 || typeof selector !== 'string')
    return undefined;
  const index = await page.evaluate(
    ([sel, knownSelectors]) => {
      const element = document.querySelector(sel);
      return element ? knownSelectors.findIndex((s) => element.matches(s)) : -1;
    },
    [selector, candidates.map((k) => k.selector)] as const,
  );
  return candidates[index];
}

/**
 * Known issues that matched nothing in this scan although their element is on the page:
 * the defect is probably fixed. Entries whose element is absent (another page) are ignored.
 */
async function possiblyFixed(page: Page, matched: Set<KnownIssue>): Promise<KnownIssue[]> {
  const unmatched = KNOWN_ISSUES.filter((k) => !matched.has(k));
  const present = await page.evaluate(
    (selectors) => selectors.map((s) => document.querySelector(s) !== null),
    unmatched.map((k) => k.selector),
  );
  return unmatched.filter((_, i) => present[i]);
}

export async function scanPage(page: Page, testInfo: TestInfo) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  // Full results are attached to the HTML report for manual review.
  await testInfo.attach('axe-results.json', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const blocking: string[] = [];
  const matched = new Set<KnownIssue>();
  for (const violation of results.violations) {
    if (violation.impact !== 'serious' && violation.impact !== 'critical') continue;

    const unknownTargets: string[] = [];
    for (const node of violation.nodes) {
      const known = await findKnownIssue(page, violation.id, node.target);
      if (known) {
        matched.add(known);
        testInfo.annotations.push({
          type: `known a11y issue ${known.finding}`,
          description: `${violation.id} on ${node.target.join(' ')}`,
        });
      } else {
        unknownTargets.push(node.target.join(' '));
      }
    }

    // Readable summary instead of a huge object diff when the test fails.
    if (unknownTargets.length > 0) {
      blocking.push(
        `${violation.impact}: ${violation.id} — ${violation.help} ` +
          `(${unknownTargets.length} element(s): ${unknownTargets.join(', ')})`,
      );
    }
  }

  // A warning, not a failure: the fix still has to be verified before the entry is removed.
  for (const issue of await possiblyFixed(page, matched)) {
    testInfo.annotations.push({
      type: `warning: known a11y issue ${issue.finding} possibly fixed`,
      description: `no ${issue.rule} violation on "${issue.selector}" — verify and remove it from KNOWN_ISSUES`,
    });
  }

  return blocking;
}
