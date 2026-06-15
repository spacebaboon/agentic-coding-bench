import { describe, expect, it } from 'vitest'
import { Temporal } from '@js-temporal/polyfill'
import {
  durationMinutes,
  formatDateRange,
  formatDuration,
  fromLocalInputValue,
  isSameLocalDay,
  toDateKey,
  toLocalInputValue,
} from './dateUtils'

describe('dateUtils', () => {
  it('formats a same-day range on one line', () => {
    const text = formatDateRange(
      '2026-05-10T08:00:00.000Z',
      '2026-05-10T16:00:00.000Z',
      'Europe/London',
    )
    // London is BST (UTC+1) in May.
    expect(text).toBe('Sun, May 10, 2026 · 09:00–17:00')
  })

  it('computes duration in minutes and a compact label', () => {
    const start = '2026-05-10T09:00:00.000Z'
    const end = '2026-05-10T10:30:00.000Z'
    expect(durationMinutes(start, end)).toBe(90)
    expect(formatDuration(start, end)).toBe('1h 30m')
  })

  it('derives the calendar-day key in the requested timezone', () => {
    const instant = '2026-05-10T23:30:00.000Z'
    expect(toDateKey(instant, 'Europe/London')).toBe('2026-05-11') // 00:30 BST next day
    expect(toDateKey(instant, 'UTC')).toBe('2026-05-10')
  })

  it('detects same local day', () => {
    expect(
      isSameLocalDay('2026-05-10T08:00:00.000Z', '2026-05-10T16:00:00.000Z', 'Europe/London'),
    ).toBe(true)
  })

  it('round-trips datetime-local values through the event timezone', () => {
    const local = '2026-05-10T09:00'
    const iso = fromLocalInputValue(local, 'Europe/London')
    expect(iso).toBe('2026-05-10T08:00:00.000Z')
    expect(toLocalInputValue(iso, 'Europe/London')).toBe(local)
  })

  it('handles wall-clock times that fall in a DST spring-forward gap', () => {
    // 2026-03-29 01:30 in London is inside the spring-forward gap
    const iso = fromLocalInputValue('2026-03-29T01:30', 'Europe/London')
    expect(() => Temporal.Instant.from(iso)).not.toThrow()
    // The instant should be the post-gap interpretation (02:30 BST = 01:30 UTC)
    expect(iso).toBe('2026-03-29T01:30:00.000Z')
  })
})
