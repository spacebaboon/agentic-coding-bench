/**
 * Booking availability rules.
 *
 * The product rule: an event is bookable from `bookingOpensAt` until the event
 * ends, as long as there are free slots. "Until the event ends" is evaluated as
 * an instant, in the event's own timezone.
 */
import type { BookingStatus, EventRecord } from './eventTypes'
import { isWithinInstantRange, parseInstant, parseIso } from './dateUtils'

export class BookingError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BookingError'
  }
}

export interface BookingState {
  status: BookingStatus
  slotsAvailable: number
  /** Whether `now` falls inside the booking window. */
  isOpenNow: boolean
}

/** Free slots remaining, never negative. */
export function getAvailableSlots(event: EventRecord): number {
  return Math.max(0, event.capacity - event.booked)
}

/**
 * Whether `now` falls inside the event's booking window. The window runs from
 * `bookingOpensAt` until the event's end instant, inclusive. This is the
 * source of truth the list and summary UI render from.
 */
export function isWithinBookingWindow(event: EventRecord, now: Date | string): boolean {
  const target = parseInstant(now)
  const opens = parseIso(event.bookingOpensAt)
  const closes = parseIso(event.endsAt)
  return isWithinInstantRange(target, opens, closes)
}

/** Derive the bookable state the UI displays. */
export function getBookingState(event: EventRecord, now: Date | string): BookingState {
  const slotsAvailable = getAvailableSlots(event)
  const isOpenNow = isWithinBookingWindow(event, now)
  let status: BookingStatus = 'open'
  if (slotsAvailable <= 0) {
    status = 'full'
  } else if (!isOpenNow) {
    status = 'closed'
  }
  return { status, slotsAvailable, isOpenNow }
}

/**
 * Submit-time guard. Throws {@link BookingError} when the event cannot be
 * booked at `now`.
 *
 * Uses the same instant window as the UI so displayed availability and submit
 * validation cannot diverge around local midnight or timezone offset changes.
 */
export function assertBookable(event: EventRecord, now: Date | string): void {
  if (getAvailableSlots(event) <= 0) {
    throw new BookingError('event is full')
  }

  if (!isWithinBookingWindow(event, now)) {
    throw new BookingError('outside booking window')
  }
}
