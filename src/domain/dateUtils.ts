/**
 * Date and time helpers, built on Temporal.
 *
 * Everything in the domain stores instants as UTC ISO strings; these helpers
 * convert to and from the event's IANA timezone for display and for the
 * `datetime-local` form inputs.
 */
import { Temporal } from '@js-temporal/polyfill'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function parseIso(iso: string): Temporal.Instant {
  return Temporal.Instant.from(iso)
}

export function parseInstant(value: Date | string): Temporal.Instant {
  return Temporal.Instant.from(value instanceof Date ? value.toISOString() : value)
}

export function compareIsoInstants(aIso: string, bIso: string): number {
  return Temporal.Instant.compare(parseIso(aIso), parseIso(bIso))
}

function zonedDateTime(iso: string, tz: string): Temporal.ZonedDateTime {
  return parseIso(iso).toZonedDateTimeISO(tz)
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function formatDate(value: Temporal.ZonedDateTime): string {
  return `${WEEKDAYS[value.dayOfWeek - 1]}, ${MONTHS[value.month - 1]} ${value.day}, ${value.year}`
}

function formatShortDateTime(value: Temporal.ZonedDateTime): string {
  return `${MONTHS[value.month - 1]} ${value.day}, ${formatTimeParts(value)}`
}

function formatTimeParts(value: Temporal.ZonedDateTime): string {
  return `${pad(value.hour)}:${pad(value.minute)}`
}

function isSameDate(a: Temporal.ZonedDateTime, b: Temporal.ZonedDateTime): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day
}

/** A long, human-readable date/time in the given zone. */
export function formatDateTime(iso: string, tz: string): string {
  const value = zonedDateTime(iso, tz)
  return `${formatDate(value)} · ${formatTimeParts(value)}`
}

export function formatTime(iso: string, tz: string): string {
  return formatTimeParts(zonedDateTime(iso, tz))
}

/**
 * Format a start/end pair. Collapses to a single line when both ends fall on
 * the same calendar day in the event's zone.
 */
export function formatDateRange(startIso: string, endIso: string, tz: string): string {
  const start = zonedDateTime(startIso, tz)
  const end = zonedDateTime(endIso, tz)
  if (isSameDate(start, end)) {
    return `${formatDate(start)} · ${formatTimeParts(start)}–${formatTimeParts(end)}`
  }
  return `${formatShortDateTime(start)} – ${formatShortDateTime(end)}`
}

/** Calendar date key (YYYY-MM-DD) for an instant, evaluated in a timezone. */
export function toDateKey(iso: string, tz: string): string {
  return zonedDateTime(iso, tz).toPlainDate().toString()
}

/** Event length in whole minutes. */
export function durationMinutes(startIso: string, endIso: string): number {
  const start = parseIso(startIso)
  const end = parseIso(endIso)
  return Math.trunc((end.epochMilliseconds - start.epochMilliseconds) / 60_000)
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
  const value = zonedDateTime(iso, tz)
  return `${value.toPlainDate().toString()}T${formatTimeParts(value)}`
}

/**
 * Convert a `datetime-local` value (wall-clock time in the event's zone) back
 * into a UTC ISO instant.
 */
export function fromLocalInputValue(localValue: string, tz: string): string {
  return Temporal.PlainDateTime.from(localValue)
    .toZonedDateTime(tz)
    .toInstant()
    .toString({ smallestUnit: 'millisecond' })
}
