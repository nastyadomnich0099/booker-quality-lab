import { faker } from '@faker-js/faker';
import type { NewMessage, NewRoom } from '../api/schemas';

/**
 * Test data builders.
 * - Every call returns unique data, so tests can run in parallel without clashing.
 * - Defaults are valid; a test overrides only the fields it is about:
 *   buildMessage({ subject: 'abcd' }) reads as "a valid message with a too-short subject".
 */

let counter = 0;
const uniqueSuffix = (): string => `${Date.now().toString(36)}${(counter++).toString(36)}`;

export function buildRoom(overrides: Partial<NewRoom> = {}): NewRoom {
  return {
    roomName: `QA-${uniqueSuffix()}`.slice(0, 20),
    type: 'Double',
    accessible: true,
    image: 'https://www.mwtestconsultancy.co.uk/img/room1.jpg',
    description: faker.lorem.sentence(),
    features: ['WiFi', 'TV'],
    roomPrice: faker.number.int({ min: 50, max: 500 }),
    ...overrides,
  };
}

export function buildMessage(overrides: Partial<NewMessage> = {}): NewMessage {
  return {
    name: faker.person.fullName(),
    email: `qa+${uniqueSuffix()}@example.com`,
    phone: '+48123456789', // 12 chars: rule is 11–21
    subject: `Booking question ${uniqueSuffix()}`, // rule is 5–100
    description: faker.lorem.sentence({ min: 8, max: 12 }), // rule is 20–2000
    ...overrides,
  };
}

/** A string of exactly `length` characters — for boundary value tests. */
export const ofLength = (length: number): string => 'a'.repeat(length);
