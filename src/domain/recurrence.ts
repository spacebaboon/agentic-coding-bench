import { Temporal } from '@js-temporal/polyfill'
import type { EventRecord, WeeklyRecurrence } from './eventTypes'
import { formatDateTime } from './dateUtils'

export const RECURRENCE_PREVIEW_LIMIT = 5

export interface RecurringEventLike {
  startsAt: string
  timezone: string
  recurrence?: WeeklyRecurrence
}

export function getRecurrencePreviewInstants(
  event: RecurringEventLike,
  limit = RECURRENCE_PREVIEW_LIMIT,
): string[] {
  const recurrence = event.recurrence
  if (!recurrence) return []

  const start = Temporal.Instant.from(event.startsAt).toZonedDateTimeISO(event.timezone)
  const occurrences = Math.min(recurrence.count, limit)

  return Array.from({ length: occurrences }, (_, index) =>
    start
      .add({ weeks: index * recurrence.intervalWeeks })
      .toInstant()
      .toString({ smallestUnit: 'millisecond' }),
  )
}

export function formatRecurrenceSummary(recurrence: WeeklyRecurrence): string {
  const interval = recurrence.intervalWeeks === 1 ? 'Weekly' : `Every ${recurrence.intervalWeeks} weeks`
  const occurrenceLabel = recurrence.count === 1 ? 'occurrence' : 'occurrences'
  return `${interval}, ${recurrence.count} ${occurrenceLabel}`
}

export function formatRecurrencePreview(event: EventRecord): string[] {
  return getRecurrencePreviewInstants(event).map((instant) => formatDateTime(instant, event.timezone))
}
