import { defineConfig, devices } from '@playwright/test';
import { env } from './src/utils/env';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 7_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  // Locally: HTML report + JSON for /triage. In CI: a blob per shard (merged later) + GitHub annotations.
  reporter: process.env.CI
    ? [['blob'], ['github']]
    : [['html', { open: 'never' }], ['list'], ['json', { outputFile: 'reports/last-run.json' }]],

  use: {
    baseURL: env.baseUrl,
    testIdAttribute: 'data-testid',
    // retain-on-failure (not on-first-retry): locally retries = 0, so on-first-retry never records.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    // API tests: no browser at all — fastest feedback.
    { name: 'api', testDir: './tests/api' },

    // UI end-to-end tests in all three browser engines + a mobile viewport.
    {
      name: 'chromium',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-safari',
      testDir: './tests/e2e',
      grep: /@mobile/,
      use: { ...devices['iPhone 14'] },
      dependencies: ['setup'],
    },

    // Accessibility and visual checks run in one engine: results must be stable and comparable.
    {
      name: 'a11y',
      testDir: './tests/a11y',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    { name: 'visual', testDir: './tests/visual', use: { ...devices['Desktop Chrome'] } },
  ],
});
