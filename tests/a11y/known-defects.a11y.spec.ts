import { test, expect, asAdmin } from '../../src/fixtures';

/**
 * Accessibility defects found during manual testing (see docs/FINDINGS.md).
 *
 * Each test describes the CORRECT behaviour and is marked `test.fail()`:
 * - today it passes because the assertion fails, as expected;
 * - when developers fix the bug, the test "unexpectedly passes" and turns red,
 *   reminding us to remove `test.fail()` — so the fix is locked in by a regression test.
 */
test.describe('Known accessibility defects', { tag: '@a11y' }, () => {
  test('A11Y-01: contact "Message" field has an accessible name', async ({ homePage, page }) => {
    test.fail(true, 'A11Y-01: <label for="message"> points to a textarea with id="description"');
    await homePage.open();

    await expect(page.getByRole('textbox', { name: 'Message' })).toBeVisible({ timeout: 3_000 });
  });

  test.describe('admin', () => {
    test.use(asAdmin);

    test('A11Y-02: create-room inputs have labels', async ({ adminRoomsPage }) => {
      test.fail(true, 'A11Y-02: room name, type, accessible and price inputs have no <label>');
      await adminRoomsPage.open();

      await expect(adminRoomsPage.roomName).toHaveAccessibleName(/room name/i, { timeout: 3_000 });
    });

    test('A11Y-04: delete-room control is reachable by keyboard', async ({
      adminRoomsPage,
      createRoom,
    }) => {
      test.fail(true, 'A11Y-04: delete is a <span> with onClick — not focusable, no role, no name');
      const room = await createRoom();
      await adminRoomsPage.open();

      const row = adminRoomsPage.rowFor(room.roomName);
      await expect(row.getByRole('button', { name: /delete/i })).toBeVisible({ timeout: 3_000 });
    });
  });
});
