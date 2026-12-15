import { test as setup, expect } from '@playwright/test';
import { BookerApi } from '../src/api/BookerApi';
import { env } from '../src/utils/env';
import { ADMIN_STORAGE_STATE } from '../src/utils/paths';

/**
 * Logs in once through the API (fast, no UI) and saves the session cookie.
 * Admin UI tests reuse it via the `adminPage` fixture instead of logging in each time.
 * The UI login flow itself is still covered — once — in tests/e2e/admin-login.spec.ts.
 */
setup('authenticate as admin', async ({ request }) => {
  await new BookerApi(request).login(env.adminUsername, env.adminPassword);

  const state = await request.storageState({ path: ADMIN_STORAGE_STATE });
  expect(state.cookies.map((c) => c.name)).toContain('token');
});
