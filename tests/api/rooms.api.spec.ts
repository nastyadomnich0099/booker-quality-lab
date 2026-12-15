import { test, expect } from '../../src/fixtures';
import { ValidationErrorSchema } from '../../src/api/schemas';
import { buildRoom } from '../../src/data/factories';

test.describe('Rooms API', { tag: '@api' }, () => {
  test('public room list matches the contract', { tag: '@smoke' }, async ({ api }) => {
    // listRooms() validates every room against RoomSchema (zod) — a contract test.
    const rooms = await api.listRooms();

    expect(rooms.length).toBeGreaterThan(0);
  });

  test(
    'admin can create a room and read it back',
    { tag: '@smoke' },
    async ({ api, createRoom }) => {
      const created = await createRoom({ type: 'Suite', roomPrice: 321 });

      const fetched = await api.getRoom(created.roomid);
      expect(fetched).toMatchObject({ roomName: created.roomName, type: 'Suite', roomPrice: 321 });
    },
  );

  test('created room appears in the public list', async ({ api, createRoom }) => {
    const created = await createRoom();

    const rooms = await api.listRooms();
    expect(rooms.map((r) => r.roomid)).toContain(created.roomid);
  });

  test('anonymous user cannot create a room', async ({ api }) => {
    const response = await api.raw.createRoom(buildRoom());

    expect(response.status()).toBe(403);
  });

  test('anonymous user cannot delete a room', async ({ api, createRoom }) => {
    const room = await createRoom();

    const response = await api.raw.deleteRoom(room.roomid);

    expect(response.status()).toBe(403);
    await expect.poll(() => api.raw.getRoom(room.roomid).then((r) => r.status())).toBe(200);
  });

  test('unknown room id returns 404', async ({ api }) => {
    test.fail(true, 'BUG-01: GET /api/room/{unknown id} returns 500 instead of 404');

    const response = await api.raw.getRoom(999_999);

    expect(response.status()).toBe(404);
  });

  test.describe('validation', () => {
    const invalidRooms = [
      { case: 'missing room name', overrides: { roomName: '' } },
      { case: 'type outside the allowed list', overrides: { type: 'Penthouse' } },
    ] as const;

    for (const { case: caseName, overrides } of invalidRooms) {
      test(`rejects ${caseName}`, async ({ adminApi }) => {
        // Cast is intentional: we are sending data the type system would never allow.
        const response = await adminApi.raw.createRoom({ ...buildRoom(), ...overrides } as never);

        expect(response.status()).toBe(400);
        ValidationErrorSchema.parse(await response.json());
      });
    }
  });
});
