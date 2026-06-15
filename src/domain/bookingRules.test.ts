import { describe, expect, it } from 'vitest'
import {
  BookingError,
  assertBookable,
  getAvailableSlots,
  getBookingState,
  isWithinBookingWindow,
} from './bookingRules'
import { makeEvent } from '../test/fixtures'

describe('bookingRules', () => {
  it('reports available slots, clamped at zero', () => {
    expect(getAvailableSlots(makeEvent({ capacity: 20, booked: 5 }))).toBe(15)
    expect(getAvailableSlots(makeEvent({ capacity: 20, booked: 25 }))).toBe(0)
  })

  it('marks an event open when there are slots and now is inside the window', () => {
    const event = makeEvent()
    const state = getBookingState(event, new Date('2026-05-10T10:00:00.000Z'))
    expect(state.status).toBe('open')
    expect(state.isOpenNow).toBe(true)
    expect(state.slotsAvailable).toBe(15)
  })

  it('marks a sold-out event full', () => {
    const event = makeEvent({ capacity: 10, booked: 10 })
    const state = getBookingState(event, new Date('2026-05-10T10:00:00.000Z'))
    expect(state.status).toBe('full')
  })

  it('marks an event closed before booking opens', () => {
    const event = makeEvent()
    const state = getBookingState(event, new Date('2026-03-01T10:00:00.000Z'))
    expect(state.status).toBe('closed')
    expect(state.isOpenNow).toBe(false)
  })

  it('allows booking a same-day event inside its window', () => {
    const event = makeEvent()
    expect(() => assertBookable(event, new Date('2026-05-10T10:00:00.000Z'))).not.toThrow()
  })

  it('rejects booking a full event', () => {
    const event = makeEvent({ capacity: 5, booked: 5 })
    expect(() => assertBookable(event, new Date('2026-05-10T10:00:00.000Z'))).toThrow(BookingError)
    expect(() => assertBookable(event, new Date('2026-05-10T10:00:00.000Z'))).toThrow('event is full')
  })

  it('rejects booking before the window opens', () => {
    const event = makeEvent()
    expect(() => assertBookable(event, new Date('2026-03-01T10:00:00.000Z'))).toThrow(
      'outside booking window',
    )
  })

  it('keeps the window helper consistent for same-day events', () => {
    const event = makeEvent()
    expect(isWithinBookingWindow(event, new Date('2026-05-10T10:00:00.000Z'))).toBe(true)
    expect(isWithinBookingWindow(event, new Date('2026-03-01T10:00:00.000Z'))).toBe(false)
  })

  it('allows booking an event that crosses midnight while it is running', () => {
    const event = makeEvent({
      startsAt: '2026-07-04T23:00:00.000Z',
      endsAt: '2026-07-05T01:00:00.000Z',
      timezone: 'Europe/London',
      bookingOpensAt: '2026-06-01T09:00:00.000Z',
    })
    const now = '2026-07-05T00:30:00.000Z'
    expect(isWithinBookingWindow(event, now)).toBe(true)
    expect(() => assertBookable(event, now)).not.toThrow()
  })
})
