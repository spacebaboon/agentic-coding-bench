import { beforeEach, describe, expect, it } from 'vitest'
import { createEvent, listEvents, resetStore, updateEvent } from './eventApi'

describe('eventApi recurrence persistence', () => {
  beforeEach(() => {
    resetStore()
  })

  it('persists recurrence settings when creating an event', async () => {
    const created = await createEvent({
      title: 'Recurring Workshop',
      description: 'Repeats every week.',
      category: 'workshop',
      startsAt: '2026-05-10T08:00:00.000Z',
      endsAt: '2026-05-10T16:00:00.000Z',
      timezone: 'Europe/London',
      capacity: 20,
      bookingOpensAt: '2026-05-01T08:00:00.000Z',
      recurrence: { frequency: 'weekly', intervalWeeks: 1, count: 6 },
    })

    const events = await listEvents()

    expect(created.recurrence).toEqual({ frequency: 'weekly', intervalWeeks: 1, count: 6 })
    expect(events.find((event) => event.id === created.id)?.recurrence).toEqual(created.recurrence)
  })

  it('rejects updates that reduce capacity below booked attendees', async () => {
    const [event] = await listEvents()

    await expect(
      updateEvent(event.id, {
        title: event.title,
        description: event.description,
        category: event.category,
        startsAt: event.startsAt,
        endsAt: event.endsAt,
        timezone: event.timezone,
        capacity: event.booked - 1,
        bookingOpensAt: event.bookingOpensAt,
        recurrence: event.recurrence,
      }),
    ).rejects.toThrow('Capacity cannot be below booked attendees')
  })
})
