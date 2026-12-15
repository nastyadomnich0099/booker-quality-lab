import { test, expect } from '../../src/fixtures';
import { env } from '../../src/utils/env';

test.describe('Auth API', { tag: '@api' }, () => {
  test(
    'valid admin credentials return a session cookie',
    { tag: '@smoke' },
    async ({ api, request }) => {
      const response = await api.raw.login(env.adminUsername, env.adminPassword);

      expect(response.status()).toBe(200);
      const { cookies } = await request.storageState();
      expect(cookies.find((c) => c.name === 'token')?.value).toBeTruthy();
    },
  );

  // Data-driven negative cases: one test per row, each with its own name in the report.
  const invalidCredentials = [
    { case: 'wrong password', username: 'admin', password: 'wrong-password' },
    { case: 'unknown user', username: 'no-such-user', password: 'password' },
    { case: 'empty username', username: '', password: 'password' },
    { case: 'empty password', username: 'admin', password: '' },
    { case: 'SQL injection in username', username: "admin' OR '1'='1", password: 'x' },
  ];

  for (const { case: caseName, username, password } of invalidCredentials) {
    test(`login is rejected: ${caseName}`, async ({ api, request }) => {
      const response = await api.raw.login(username, password);

      expect(response.status()).toBe(403);
      const { cookies } = await request.storageState();
      expect(cookies.some((c) => c.name === 'token')).toBe(false);
    });
  }
});
