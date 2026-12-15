import { z } from 'zod';

/**
 * Response contracts. Validating every response against a schema catches
 * "status 200 but the body is wrong" bugs that status-only checks miss.
 * Rules mirror the validation annotations in the app's source code.
 */

export const RoomTypeSchema = z.enum(['Single', 'Double', 'Twin', 'Family', 'Suite']);

export const RoomSchema = z.object({
  roomid: z.number().int().positive(),
  roomName: z.string().min(1),
  type: RoomTypeSchema,
  accessible: z.boolean(),
  image: z.string(),
  description: z.string(),
  features: z.array(z.string()),
  roomPrice: z.number().int().nonnegative(),
});

export const RoomListSchema = z.object({ rooms: z.array(RoomSchema) });

/**
 * Minimal room list used only for cleanup. Deliberately lenient: it must still parse
 * when a test produced an invalid room (e.g. a blank name), so the room can be deleted.
 */
export const RoomRefListSchema = z.object({
  rooms: z.array(z.object({ roomid: z.number(), roomName: z.string() })),
});

export const MessageSchema = z.object({
  messageid: z.number().int().positive(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  subject: z.string(),
  description: z.string(),
});

export const ValidationErrorSchema = z.object({
  fieldErrors: z.array(z.string()).min(1),
});

export type Room = z.infer<typeof RoomSchema>;
export type RoomType = z.infer<typeof RoomTypeSchema>;
export type NewRoom = Omit<Room, 'roomid'>;
export type Message = z.infer<typeof MessageSchema>;
export type NewMessage = Omit<Message, 'messageid'>;
