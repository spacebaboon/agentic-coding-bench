/**
 * Date and time helpers, built on Temporal via @js-temporal/polyfill.
 *
 * Everything in the domain stores instants as UTC ISO strings; these helpers
 * convert to and from the event's IANA timezone for display and for the
 * `datetime-local` form inputs.
 */
import { Temporal } from '@js-temporal/polyfill'
import type { RecurrenceFrequency, RecurrenceSettings } from './eventTypes'

const WEEKDAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

function toZDT(iso: string, tz: string): Temporal.ZonedDateTime {
  return Temporal.Instant.from(iso).toZonedDateTimeISO(tz)
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export function parseIso(iso: string): Temporal.Instant {
  return Temporal.Instant.from(iso)
}

/** A long, human-readable date/time in the given zone. */
export function formatDateTime(iso: string, tz: string): string {
  const zdt = toZDT(iso, tz)
  return `${WEEKDAY_NAMES[zdt.dayOfWeek - 1]}, ${MONTH_NAMES[zdt.month - 1]} ${zdt.day}, ${zdt.year} · ${pad(zdt.hour)}:${pad(zdt.minute)}`
}

export function formatTime(iso: string, tz: string): string {
  const zdt = toZDT(iso, tz)
  return `${pad(zdt.hour)}:${pad(zdt.minute)}`
}

/**
 * Format a start/end pair. Collapses to a single line when both ends fall on
 * the same calendar day in the event's zone.
 */
export function formatDateRange(startIso: string, endIso: string, tz: string): string {
  const start = toZDT(startIso, tz)
  const end = toZDT(endIso, tz)
  if (start.year === end.year && start.month === end.month && start.day === end.day) {
    return `${WEEKDAY_NAMES[start.dayOfWeek - 1]}, ${MONTH_NAMES[start.month - 1]} ${start.day}, ${start.year} · ${pad(start.hour)}:${pad(start.minute)}–${pad(end.hour)}:${pad(end.minute)}`
  }
  return `${MONTH_NAMES[start.month - 1]} ${start.day}, ${pad(start.hour)}:${pad(start.minute)} – ${MONTH_NAMES[end.month - 1]} ${end.day}, ${pad(end.hour)}:${pad(end.minute)}`
}

/** Calendar date key (YYYY-MM-DD) for an instant, evaluated in a timezone. */
export function toDateKey(iso: string, tz: string): string {
  const zdt = toZDT(iso, tz)
  return `${zdt.year}-${pad(zdt.month)}-${pad(zdt.day)}`
}

/** Event length in whole minutes. */
export function durationMinutes(startIso: string, endIso: string): number {
  const start = Temporal.Instant.from(startIso)
  const end = Temporal.Instant.from(endIso)
  return Math.floor((end.epochMilliseconds - start.epochMilliseconds) / 60000)
}

/** Compact duration label, e.g. "2h", "45m", "1h 30m". */
export function formatDuration(startIso: string, endIso: string): string {
  const total = durationMinutes(startIso, endIso)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours && minutes) return `${hours}h ${minutes}m`
  if (hours) return `${hours}h`
  return `${minutes}m`
}

/** Inclusive instant-range test: `start <= target <= end`. */
export function isWithinInstantRange(
  target: Temporal.Instant,
  start: Temporal.Instant,
  end: Temporal.Instant,
): boolean {
  return Temporal.Instant.compare(target, start) >= 0 && Temporal.Instant.compare(target, end) <= 0
}

/** Whether two instants land on the same calendar day in the given zone. */
export function isSameLocalDay(aIso: string, bIso: string, tz: string): boolean {
  return toDateKey(aIso, tz) === toDateKey(bIso, tz)
}

/** Convert a UTC instant into a `datetime-local` value in the event's zone. */
export function toLocalInputValue(iso: string, tz: string): string {
  const zdt = toZDT(iso, tz)
  return `${zdt.year}-${pad(zdt.month)}-${pad(zdt.day)}T${pad(zdt.hour)}:${pad(zdt.minute)}`
}

/**
 * Generate occurrence start/end pairs for a recurring event. Stops when
 * `recurrence.endsAt` is exceeded or `maxCount` is reached (default 12).
 */
export function generateOccurrences(
  firstStart: string,
  firstEnd: string,
  recurrence: RecurrenceSettings,
  tz: string,
  maxCount = 12,
): Array<{ start: string; end: string }> {
  const occurrences: Array<{ start: string; end: string }> = []
  const durationMs =
    Temporal.Instant.from(firstEnd).epochMilliseconds -
    Temporal.Instant.from(firstStart).epochMilliseconds
  let current = Temporal.Instant.from(firstStart).toZonedDateTimeISO(tz)

  while (occurrences.length < maxCount) {
    if (recurrence.endsAt) {
      const limit = Temporal.Instant.from(recurrence.endsAt)
      if (Temporal.Instant.compare(current.toInstant(), limit) > 0) break
    }
    const startStr = current.toInstant().toString({ smallestUnit: 'millisecond' })
    const endStr = current
      .toInstant()
      .add({ milliseconds: durationMs })
      .toString({ smallestUnit: 'millisecond' })
    occurrences.push({ start: startStr, end: endStr })
    current = advanceRecurrence(current, recurrence.frequency)
  }

  return occurrences
}

function advanceRecurrence(
  zdt: Temporal.ZonedDateTime,
  frequency: RecurrenceFrequency,
): Temporal.ZonedDateTime {
  switch (frequency) {
    case 'weekly':
      return zdt.add({ weeks: 1 })
    case 'biweekly':
      return zdt.add({ weeks: 2 })
    case 'monthly':
      return zdt.add({ months: 1 })
  }
}

/** Human-readable recurrence label, e.g. "Weekly" or "Weekly until Jun 2026". */
export function formatRecurrence(recurrence: RecurrenceSettings, tz: string): string {
  const freqLabel =
    recurrence.frequency === 'weekly'
      ? 'Weekly'
      : recurrence.frequency === 'biweekly'
        ? 'Biweekly'
        : 'Monthly'
  if (!recurrence.endsAt) return freqLabel
  const end = Temporal.Instant.from(recurrence.endsAt).toZonedDateTimeISO(tz)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${freqLabel} until ${months[end.month - 1]} ${end.year}`
}

/**
 * Convert a `datetime-local` value (wall-clock time in the event's zone) back
 * into a UTC ISO instant.
 */
export function fromLocalInputValue(localValue: string, tz: string): string {
  const [datePart, timePart] = localValue.split('T')
  const [year, month, day] = datePart.split('-').map(Number)
  const [hour, minute] = timePart.split(':').map(Number)
  return Temporal.ZonedDateTime.from(
    {
      year,
      month,
      day,
      hour,
      minute,
      timeZone: tz,
    },
    { disambiguation: 'later' },
  )
    .toInstant()
    .toString({ smallestUnit: 'millisecond' })
}
