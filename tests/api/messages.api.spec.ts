import { test, expect } from '../../src/fixtures';
import { ValidationErrorSchema, type NewMessage } from '../../src/api/schemas';
import { buildMessage, ofLength } from '../../src/data/factories';

/**
 * Boundary value analysis for the contact message API.
 * Rules (from the app's validation): phone 11–21, subject 5–100, message 20–2000 characters.
 * For each limit we test the value just outside and exactly on the boundary.
 */
test.describe('Messages API', { tag: '@api' }, () => {
  test('valid message is accepted', { tag: '@smoke' }, async ({ api }) => {
    const message = buildMessage();

    const created = await api.sendMessage(message);

    expect(created).toMatchObject(message);
  });

  const boundaries: { field: keyof NewMessage; length: number; valid: boolean }[] = [
    { field: 'phone', length: 10, valid: false },
    { field: 'phone', length: 11, valid: true },
    { field: 'phone', length: 21, valid: true },
    { field: 'phone', length: 22, valid: false },
    { field: 'subject', length: 4, valid: false },
    { field: 'subject', length: 5, valid: true },
    { field: 'subject', length: 100, valid: true },
    { field: 'subject', length: 101, valid: false },
    { field: 'description', length: 19, valid: false },
    { field: 'description', length: 20, valid: true },
    { field: 'description', length: 2000, valid: true },
    { field: 'description', length: 2001, valid: false },
  ];

  for (const { field, length, valid } of boundaries) {
    test(`${field} of ${length} chars is ${valid ? 'accepted' : 'rejected'}`, async ({ api }) => {
      const response = await api.raw.sendMessage(buildMessage({ [field]: ofLength(length) }));

      expect(response.status()).toBe(valid ? 201 : 400);
    });
  }

  const requiredFields: (keyof NewMessage)[] = ['name', 'email', 'phone', 'subject', 'description'];

  for (const field of requiredFields) {
    test(`blank ${field} is rejected with a field error`, async ({ api }) => {
      const response = await api.raw.sendMessage(buildMessage({ [field]: '' }));

      expect(response.status()).toBe(400);
      const { fieldErrors } = ValidationErrorSchema.parse(await response.json());
      expect(fieldErrors.join(' ').toLowerCase()).toContain(
        field === 'description' ? 'message' : field,
      );
    });
  }

  test('invalid email format is rejected', async ({ api }) => {
    const response = await api.raw.sendMessage(buildMessage({ email: 'not-an-email' }));

    expect(response.status()).toBe(400);
  });
});
