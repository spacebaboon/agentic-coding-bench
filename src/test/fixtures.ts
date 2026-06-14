import type { EventRecord } from '../domain/eventTypes'

/**
 * Deterministic event builder for tests. Defaults describe an ordinary
 * same-day, currently-open event; pass overrides to vary individual fields.
 */
export function makeEvent(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: 'evt-test',
    title: 'Test Event',
    description: 'An event used in tests.',
    category: 'workshop',
    startsAt: '2026-05-10T09:00:00.000Z',
    endsAt: '2026-05-10T17:00:00.000Z',
    timezone: 'Europe/London',
    capacity: 20,
    booked: 5,
    bookingOpensAt: '2026-04-01T09:00:00.000Z',
    ...overrides,
  }
}
