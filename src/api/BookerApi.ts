import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import {
  MessageSchema,
  RoomListSchema,
  RoomSchema,
  type Message,
  type NewMessage,
  type NewRoom,
  type Room,
} from './schemas';

/**
 * Thin typed client over the app's REST API.
 *
 * Two kinds of methods:
 * - `createRoom()`, `getRoom()` … — "happy path" helpers that assert success and return
 *   parsed, schema-validated data. Used to prepare test data quickly.
 * - `raw.*` — return the raw response, so tests can check negative cases (400, 403, 404).
 *
 * Authentication is a `token` cookie. The request context keeps cookies,
 * so after `login()` every call from the same context is authenticated.
 */
export class BookerApi {
  constructor(private readonly request: APIRequestContext) {}

  readonly raw = {
    login: (username: string, password: string): Promise<APIResponse> =>
      this.request.post('/api/auth/login', { data: { username, password } }),
    listRooms: (): Promise<APIResponse> => this.request.get('/api/room'),
    getRoom: (id: number): Promise<APIResponse> => this.request.get(`/api/room/${id}`),
    createRoom: (room: Partial<NewRoom>): Promise<APIResponse> =>
      this.request.post('/api/room', { data: room }),
    deleteRoom: (id: number): Promise<APIResponse> => this.request.delete(`/api/room/${id}`),
    sendMessage: (message: Partial<NewMessage>): Promise<APIResponse> =>
      this.request.post('/api/message', { data: message }),
  };

  async login(username: string, password: string): Promise<void> {
    const response = await this.raw.login(username, password);
    await expect(response, 'admin login should succeed').toBeOK();
  }

  async listRooms(): Promise<Room[]> {
    const response = await this.raw.listRooms();
    await expect(response).toBeOK();
    return RoomListSchema.parse(await response.json()).rooms;
  }

  async getRoom(id: number): Promise<Room> {
    const response = await this.raw.getRoom(id);
    await expect(response).toBeOK();
    return RoomSchema.parse(await response.json());
  }

  async createRoom(room: NewRoom): Promise<Room> {
    const response = await this.raw.createRoom(room);
    expect(response.status(), await response.text()).toBe(201);
    return RoomSchema.parse(await response.json());
  }

  async deleteRoom(id: number): Promise<void> {
    const response = await this.raw.deleteRoom(id);
    expect(response.status()).toBe(202);
  }

  async sendMessage(message: NewMessage): Promise<Message> {
    const response = await this.raw.sendMessage(message);
    expect(response.status(), await response.text()).toBe(201);
    return MessageSchema.parse(await response.json());
  }
}
