import { test, expect, asAdmin } from '../../src/fixtures';
import { scanPage } from '../../src/utils/a11y';

/**
 * Automated WCAG 2.2 AA scan. Automation finds roughly a third of issues;
 * the rest is covered by docs/A11Y_CHECKLIST.md (keyboard, VoiceOver, zoom).
 */
test.describe('Accessibility scan (axe, WCAG 2.2 AA)', { tag: '@a11y' }, () => {
  test('home page', async ({ homePage, page }, testInfo) => {
    // Wait for the room list so the scan does not depend on timing. The home page shows a
    // fixed set of rooms (rooms created through the API do not appear there), so we cannot
    // wait for our own room as on the admin page.
    await homePage.open();
    await expect(homePage.bookNowLinks.first()).toBeVisible();

    expect(await scanPage(page, testInfo)).toEqual([]);
  });

  test('contact form with validation errors', async ({ homePage, page }, testInfo) => {
    await homePage.open();
    await homePage.contactForm.submitButton.click();
    await expect(homePage.contactForm.errors.first()).toBeVisible();

    // Error states are where accessibility usually breaks — scan them too.
    expect(await scanPage(page, testInfo)).toEqual([]);
  });

  test('admin login page', async ({ loginPage, page }, testInfo) => {
    await loginPage.open();

    expect(await scanPage(page, testInfo)).toEqual([]);
  });

  test.describe('as admin', () => {
    test.use(asAdmin);

    test('admin rooms page', async ({ adminRoomsPage, page, createRoom }, testInfo) => {
      // Wait for our own room so the room list is loaded: the scan must not depend on timing.
      const room = await createRoom();
      await adminRoomsPage.open();
      await expect(adminRoomsPage.rowFor(room.roomName)).toBeVisible();

      expect(await scanPage(page, testInfo)).toEqual([]);
    });
  });
});
