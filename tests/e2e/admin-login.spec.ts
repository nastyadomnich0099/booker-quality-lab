import { test, expect } from '../../src/fixtures';
import { env } from '../../src/utils/env';

// The only place where we log in through the UI. All other admin tests reuse a saved session.
test.describe('Admin login', { tag: '@ui' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test(
    'admin logs in and lands on the rooms page',
    { tag: '@smoke' },
    async ({ loginPage, page }) => {
      await loginPage.login(env.adminUsername, env.adminPassword);

      await expect(page).toHaveURL(/\/admin\/rooms/);
      await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
    },
  );

  test('wrong password shows an error and keeps the user on login', async ({ loginPage, page }) => {
    await loginPage.login(env.adminUsername, 'definitely-wrong');

    await expect(loginPage.errorAlert).toHaveText('Invalid credentials');
    await expect(page).not.toHaveURL(/\/admin\/rooms/);
  });

  test('admin pages are not reachable without a session', async ({ page, loginPage }) => {
    await page.goto('/admin/rooms');

    await expect(loginPage.loginButton).toBeVisible();
  });
});
