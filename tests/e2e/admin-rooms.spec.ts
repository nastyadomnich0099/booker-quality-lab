import { test, expect, asAdmin } from '../../src/fixtures';
import { buildRoom } from '../../src/data/factories';

test.use(asAdmin);

test.describe('Admin rooms', { tag: '@ui' }, () => {
  test(
    'admin creates a room through the UI',
    { tag: '@smoke' },
    async ({ adminRoomsPage, cleanupRoomNamed }) => {
      const room = buildRoom({ type: 'Family', roomPrice: 199, features: ['WiFi', 'Safe'] });
      cleanupRoomNamed(room.roomName);
      await adminRoomsPage.open();

      await adminRoomsPage.createRoom(room);

      const row = adminRoomsPage.rowFor(room.roomName);
      await expect(row).toBeVisible();
      await expect(row).toContainText('Family');
      await expect(row).toContainText('199');
    },
  );

  // UI + API together: data is prepared through the API (fast, reliable),
  // only the behaviour under test goes through the UI.
  test('room created through the API is listed in the admin panel', async ({
    adminRoomsPage,
    createRoom,
  }) => {
    const room = await createRoom();

    await adminRoomsPage.open();

    await expect(adminRoomsPage.rowFor(room.roomName)).toBeVisible();
  });

  test('admin cannot create a room without a name', async ({ adminRoomsPage, page }) => {
    // Assert on this test's own create request, not on the shared room list:
    // a total row count is unreliable (async load + parallel tests change it).
    await adminRoomsPage.open();
    await adminRoomsPage.price.fill('100');
    const createResponse = page.waitForResponse(
      (r) => r.request().method() === 'POST' && /\/room\/?$/.test(new URL(r.url()).pathname),
    );

    await adminRoomsPage.createButton.click();

    await expect(adminRoomsPage.errorAlert).toContainText('Room name must be set');
    expect((await createResponse).status()).toBe(400);
  });
});
