import { describe, expect, it } from 'vitest'
import { getRecurrencePreviewInstants } from './recurrence'

describe('recurrence', () => {
  it('generates weekly preview instants from the event timezone', () => {
    const preview = getRecurrencePreviewInstants({
      startsAt: '2026-03-22T09:00:00.000Z',
      timezone: 'Europe/London',
      recurrence: { frequency: 'weekly', intervalWeeks: 1, count: 3 },
    })

    expect(preview).toEqual([
      '2026-03-22T09:00:00.000Z',
      '2026-03-29T08:00:00.000Z',
      '2026-04-05T08:00:00.000Z',
    ])
  })

  it('limits preview dates', () => {
    const preview = getRecurrencePreviewInstants(
      {
        startsAt: '2026-05-10T08:00:00.000Z',
        timezone: 'Europe/London',
        recurrence: { frequency: 'weekly', intervalWeeks: 2, count: 10 },
      },
      3,
    )

    expect(preview).toHaveLength(3)
    expect(preview[2]).toBe('2026-06-07T08:00:00.000Z')
  })
})
