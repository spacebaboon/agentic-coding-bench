import { describe, expect, it } from 'vitest'
import { renderHook } from '@testing-library/react'
import { makeEvent } from '../test/fixtures'
import { useEventFilters } from './useEventFilters'

describe('useEventFilters', () => {
  it('sorts events by start instant without coercing Temporal values', () => {
    const events = [
      makeEvent({ id: 'later', title: 'Later', startsAt: '2026-05-11T09:00:00.000Z' }),
      makeEvent({ id: 'earlier-b', title: 'Beta', startsAt: '2026-05-10T09:00:00.000Z' }),
      makeEvent({ id: 'earlier-a', title: 'Alpha', startsAt: '2026-05-10T09:00:00.000Z' }),
    ]

    const { result } = renderHook(() => useEventFilters(events, new Date('2026-05-10T10:00:00.000Z')))

    expect(result.current.visibleEvents.map((event) => event.id)).toEqual([
      'earlier-a',
      'earlier-b',
      'later',
    ])
  })
})
