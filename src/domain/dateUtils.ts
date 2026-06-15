/**
 * Date and time helpers, built on Temporal.
 *
 * Everything in the domain stores instants as UTC ISO strings; these helpers
 * convert to and from the event's IANA timezone for display and for the
 * `datetime-local` form inputs.
 */
import { Temporal } from '@js-temporal/polyfill'

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const WEEKDAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function padZero(num: number): string {
  return String(num).padStart(2, '0')
}

export function parseIso(iso: string): Temporal.Instant {
  return Temporal.Instant.from(iso)
}

/** A long, human-readable date/time in the given zone. */
export function formatDateTime(iso: string, tz: string): string {
  const zdt = Temporal.Instant.from(iso).toZonedDateTimeISO(tz)
  const weekday = WEEKDAY_NAMES[zdt.dayOfWeek - 1]
  const monthName = MONTH_NAMES[zdt.month - 1]
  return `${weekday}, ${monthName} ${zdt.day}, ${zdt.year} · ${padZero(zdt.hour)}:${padZero(zdt.minute)}`
}

export function formatTime(iso: string, tz: string): string {
  const zdt = Temporal.Instant.from(iso).toZonedDateTimeISO(tz)
  return `${padZero(zdt.hour)}:${padZero(zdt.minute)}`
}

/**
 * Format a start/end pair. Collapses to a single line when both ends fall on
 * the same calendar day in the event's zone.
 */
export function formatDateRange(startIso: string, endIso: string, tz: string): string {
  const start = Temporal.Instant.from(startIso).toZonedDateTimeISO(tz)
  const end = Temporal.Instant.from(endIso).toZonedDateTimeISO(tz)
  if (start.year === end.year && start.month === end.month && start.day === end.day) {
    const weekday = WEEKDAY_NAMES[start.dayOfWeek - 1]
    const monthName = MONTH_NAMES[start.month - 1]
    return `${weekday}, ${monthName} ${start.day}, ${start.year} · ${padZero(start.hour)}:${padZero(start.minute)}–${padZero(end.hour)}:${padZero(end.minute)}`
  }
  const startMonthName = MONTH_NAMES[start.month - 1]
  const endMonthName = MONTH_NAMES[end.month - 1]
  return `${startMonthName} ${start.day}, ${padZero(start.hour)}:${padZero(start.minute)} – ${endMonthName} ${end.day}, ${padZero(end.hour)}:${padZero(end.minute)}`
}

/** Calendar date key (YYYY-MM-DD) for an instant, evaluated in a timezone. */
export function toDateKey(iso: string, tz: string): string {
  const zdt = Temporal.Instant.from(iso).toZonedDateTimeISO(tz)
  return `${zdt.year}-${padZero(zdt.month)}-${padZero(zdt.day)}`
}

/** Event length in whole minutes. */
export function durationMinutes(startIso: string, endIso: string): number {
  const start = Temporal.Instant.from(startIso)
  const end = Temporal.Instant.from(endIso)
  const duration = start.until(end)
  return Math.round(duration.total({ unit: 'minute' }))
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
  end: Temporal.Instant
): boolean {
  return Temporal.Instant.compare(target, start) >= 0 && Temporal.Instant.compare(target, end) <= 0
}

/** Whether two instants land on the same calendar day in the given zone. */
export function isSameLocalDay(aIso: string, bIso: string, tz: string): boolean {
  return toDateKey(aIso, tz) === toDateKey(bIso, tz)
}

/** Convert a UTC instant into a `datetime-local` value in the event's zone. */
export function toLocalInputValue(iso: string, tz: string): string {
  const zdt = Temporal.Instant.from(iso).toZonedDateTimeISO(tz)
  return `${zdt.year}-${padZero(zdt.month)}-${padZero(zdt.day)}T${padZero(zdt.hour)}:${padZero(zdt.minute)}`
}

/**
 * Convert a `datetime-local` value (wall-clock time in the event's zone) back
 * into a UTC ISO instant.
 */
export function fromLocalInputValue(localValue: string, tz: string): string {
  const pdt = Temporal.PlainDateTime.from(localValue)
  const zdt = pdt.toZonedDateTime(tz)
  return zdt.toInstant().toString({ fractionalSecondDigits: 3 })
}

