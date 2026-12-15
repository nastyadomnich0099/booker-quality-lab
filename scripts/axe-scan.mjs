#!/usr/bin/env node
/**
 * One-off axe scan of a page, for the a11y-auditor agent and manual checks.
 *
 *   node scripts/axe-scan.mjs <path-or-url> [--admin] [--wait "<css selector>"]
 *
 * Prints JSON: { url, violations: [{ id, impact, help, helpUrl, wcag, nodes: [{ target, html, summary }] }] }.
 * Uses the same WCAG tags as the test suite (src/utils/a11y.ts → WCAG_TAGS — keep in sync).
 * --admin reuses the admin session saved by tests/auth.setup.ts (.auth/admin.json).
 * Does not change any files.
 */
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import 'dotenv/config';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const ADMIN_STORAGE_STATE = '.auth/admin.json';

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--wait');
const admin = args.includes('--admin');
const waitIndex = args.indexOf('--wait');
const waitFor = waitIndex >= 0 ? args[waitIndex + 1] : undefined;

if (!target) {
  console.error('Usage: node scripts/axe-scan.mjs <path-or-url> [--admin] [--wait "<css selector>"]');
  process.exit(2);
}
if (admin && !existsSync(ADMIN_STORAGE_STATE)) {
  console.error(`No ${ADMIN_STORAGE_STATE}. Create it with: npx playwright test --project=setup`);
  process.exit(2);
}

const baseUrl = process.env.BASE_URL ?? 'https://automationintesting.online';
const url = new URL(target, baseUrl).toString();

const browser = await chromium.launch();
try {
  const context = await browser.newContext(admin ? { storageState: ADMIN_STORAGE_STATE } : {});
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForLoadState('networkidle');
  if (waitFor) await page.locator(waitFor).first().waitFor();

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const violations = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    helpUrl: v.helpUrl,
    wcag: v.tags.filter((t) => t.startsWith('wcag')),
    nodes: v.nodes.map((n) => ({ target: n.target, html: n.html, summary: n.failureSummary })),
  }));
  console.log(JSON.stringify({ url: page.url(), violations }, null, 2));
} finally {
  await browser.close();
}
