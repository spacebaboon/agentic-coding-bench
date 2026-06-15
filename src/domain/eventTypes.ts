/**
 * Core domain types for the Event Booking Admin.
 *
 * Instants (`startsAt`, `endsAt`, `bookingOpensAt`) are stored as ISO 8601
 * strings in UTC (e.g. "2026-05-10T09:00:00.000Z"). The `timezone` field is the
 * IANA zone the event is presented in (e.g. "Europe/London"); all display
 * formatting converts the UTC instants into that zone.
 */

export type BookingStatus = 'open' | 'closed' | 'full'

export type EventCategory = 'workshop' | 'webinar' | 'conference' | 'meetup'

export const EVENT_CATEGORIES: readonly EventCategory[] = [
  'workshop',
  'webinar',
  'conference',
  'meetup',
]

export type RecurrenceFrequency = 'weekly' | 'biweekly' | 'monthly'

export const RECURRENCE_FREQUENCIES: readonly RecurrenceFrequency[] = [
  'weekly',
  'biweekly',
  'monthly',
]

export interface RecurrenceSettings {
  frequency: RecurrenceFrequency
  /** UTC instant after which no new occurrences start. Omit for an open-ended series. */
  endsAt?: string
}

export interface EventRecord {
  id: string
  title: string
  description: string
  category: EventCategory
  /** UTC instant the event starts. */
  startsAt: string
  /** UTC instant the event ends. */
  endsAt: string
  /** IANA timezone the event is presented in. */
  timezone: string
  /** Maximum number of attendees. */
  capacity: number
  /** Attendees already booked. */
  booked: number
  /** UTC instant from which booking is allowed. */
  bookingOpensAt: string
  /** Recurrence settings for repeating events. Undefined for one-off events. */
  recurrence?: RecurrenceSettings
}

/**
 * The shape used to create or update an event. Mirrors {@link EventRecord}
 * without the server-owned `id` and `booked` fields.
 */
export interface EventDraft {
  title: string
  description: string
  category: EventCategory
  startsAt: string
  endsAt: string
  timezone: string
  capacity: number
  bookingOpensAt: string
  recurrence?: RecurrenceSettings
}
