import { test as base, expect, request as playwrightRequest } from '@playwright/test';
import { BookerApi } from '../api/BookerApi';
import { RoomRefListSchema, type NewRoom, type Room } from '../api/schemas';
import { buildRoom } from '../data/factories';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminRoomsPage } from '../pages/AdminRoomsPage';
import { HomePage } from '../pages/HomePage';
import { env } from '../utils/env';
import { ADMIN_STORAGE_STATE } from '../utils/paths';

type Fixtures = {
  /** Anonymous API client (no cookies) — for public endpoints and negative auth tests. */
  api: BookerApi;
  /** API client logged in as admin. Each test gets its own session. */
  adminApi: BookerApi;
  /**
   * Factory that creates rooms through the API and deletes them after the test,
   * even if the test fails. Tests never leave data behind.
   */
  createRoom: (overrides?: Partial<NewRoom>) => Promise<Room>;
  /** Tracks rooms created through the UI so they are cleaned up too. */
  cleanupRoomNamed: (roomName: string) => void;
  /**
   * Key that moves focus to the next focusable element, including buttons and links.
   * WebKit follows Safari's default: plain Tab skips buttons/links unless
   * "Press Tab to highlight each item" is on; Alt(Option)+Tab is the equivalent keystroke.
   */
  tabKey: string;

  homePage: HomePage;
  loginPage: AdminLoginPage;
  adminRoomsPage: AdminRoomsPage;
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new BookerApi(request));
  },

  adminApi: async ({}, use) => {
    const context = await playwrightRequest.newContext({ baseURL: env.baseUrl });
    const api = new BookerApi(context);
    await api.login(env.adminUsername, env.adminPassword);
    await use(api);
    await context.dispose();
  },

  createRoom: async ({ adminApi }, use) => {
    const created: number[] = [];
    await use(async (overrides) => {
      const room = await adminApi.createRoom(buildRoom(overrides));
      created.push(room.roomid);
      return room;
    });
    for (const id of created) await adminApi.deleteRoom(id);
  },

  cleanupRoomNamed: async ({ adminApi }, use) => {
    const names: string[] = [];
    await use((roomName) => names.push(roomName));
    if (names.length === 0) return;
    // Lenient parse (not listRooms()): a room left by a failed negative test may break
    // the strict contract, e.g. a blank name — it still has to be found and deleted.
    const response = await adminApi.raw.listRooms();
    await expect(response).toBeOK();
    const { rooms } = RoomRefListSchema.parse(await response.json());
    for (const room of rooms.filter((r) => names.includes(r.roomName))) {
      await adminApi.deleteRoom(room.roomid);
    }
  },

  tabKey: async ({ browserName }, use) => {
    await use(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new AdminLoginPage(page));
  },

  adminRoomsPage: async ({ page }, use) => {
    await use(new AdminRoomsPage(page));
  },
});

/**
 * Use in admin spec files: `test.use(asAdmin)`.
 * Reuses the session saved by auth.setup.ts, so there is no UI login in every test,
 * and all project settings (browser, viewport, baseURL) stay intact.
 */
export const asAdmin = { storageState: ADMIN_STORAGE_STATE } as const;

export { expect };
