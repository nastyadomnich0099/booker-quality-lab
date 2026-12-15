import { test, expect } from '../../src/fixtures';

/**
 * Visual regression. Baselines depend on OS fonts and rendering, so they are
 * generated and compared only inside the Playwright Docker image (npm run test:docker),
 * never on a developer laptop. Update with: --update-snapshots, then review the diff in the PR.
 */
test.describe('Visual regression', { tag: '@visual' }, () => {
  test('contact form', async ({ homePage }) => {
    await homePage.open();

    await expect(homePage.contactForm.root).toHaveScreenshot('contact-form.png');
  });

  test('contact form success state', async ({ homePage }) => {
    await homePage.open();
    await homePage.contactForm.send({
      name: 'Visual Test',
      email: 'visual@example.com',
      phone: '+48123456789',
      subject: 'Stable subject',
      description: 'A stable message used for the screenshot.',
    });
    await expect(homePage.contactForm.successHeading).toBeVisible();

    await expect(homePage.contactForm.root).toHaveScreenshot('contact-form-success.png');
  });
});
