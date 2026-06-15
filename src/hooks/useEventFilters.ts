/**
 * Derives the filtered/sorted view of events from a small filter state.
 * Filtering by booking status uses {@link getBookingState}, so the "only
 * bookable" view reflects exactly what the summary UI shows.
 */
import { useMemo, useState } from 'react'
import type { BookingStatus, EventCategory, EventRecord } from '../domain/eventTypes'
import { getBookingState } from '../domain/bookingRules'
import { parseIso } from '../domain/dateUtils'

import { Temporal } from '@js-temporal/polyfill'

export type StatusFilter = BookingStatus | 'all'
export type CategoryFilter = EventCategory | 'all'

export interface EventFilters {
  search: string
  category: CategoryFilter
  status: StatusFilter
  onlyBookable: boolean
}

export const DEFAULT_FILTERS: EventFilters = {
  search: '',
  category: 'all',
  status: 'all',
  onlyBookable: false,
}

export interface UseEventFiltersResult {
  filters: EventFilters
  setSearch: (search: string) => void
  setCategory: (category: CategoryFilter) => void
  setStatus: (status: StatusFilter) => void
  setOnlyBookable: (onlyBookable: boolean) => void
  reset: () => void
  visibleEvents: EventRecord[]
  totalCount: number
}

function matchesSearch(event: EventRecord, search: string): boolean {
  const needle = search.trim().toLowerCase()
  if (!needle) return true
  return (
    event.title.toLowerCase().includes(needle) ||
    event.description.toLowerCase().includes(needle)
  )
}

export function useEventFilters(events: EventRecord[], now: Date = new Date()): UseEventFiltersResult {
  const [filters, setFilters] = useState<EventFilters>(DEFAULT_FILTERS)

  const visibleEvents = useMemo(() => {
    return events
      .filter((event) => {
        if (!matchesSearch(event, filters.search)) return false
        if (filters.category !== 'all' && event.category !== filters.category) return false

        const state = getBookingState(event, now)
        if (filters.status !== 'all' && state.status !== filters.status) return false
        if (filters.onlyBookable && !(state.status === 'open' && state.isOpenNow)) return false

        return true
      })
      .sort(
        (a, b) =>
          Temporal.Instant.compare(parseIso(a.startsAt), parseIso(b.startsAt)) ||
          a.title.localeCompare(b.title),
      )
  }, [events, filters, now])

  return {
    filters,
    setSearch: (search) => setFilters((prev) => ({ ...prev, search })),
    setCategory: (category) => setFilters((prev) => ({ ...prev, category })),
    setStatus: (status) => setFilters((prev) => ({ ...prev, status })),
    setOnlyBookable: (onlyBookable) => setFilters((prev) => ({ ...prev, onlyBookable })),
    reset: () => setFilters(DEFAULT_FILTERS),
    visibleEvents,
    totalCount: events.length,
  }
}
