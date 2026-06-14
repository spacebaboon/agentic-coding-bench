/**
 * Date and time helpers, built on Day.js.
 *
 * Everything in the domain stores instants as UTC ISO strings; these helpers
 * convert to and from the event's IANA timezone for display and for the
 * `datetime-local` form inputs.
 */
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import duration from 'dayjs/plugin/duration'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(duration)

/** Format used by `<input type="datetime-local">`. */
const LOCAL_INPUT_FORMAT = 'YYYY-MM-DDTHH:mm'

export function parseIso(iso: string): Dayjs {
  return dayjs(iso)
}

/** A long, human-readable date/time in the given zone. */
export function formatDateTime(iso: string, tz: string): string {
  return dayjs(iso).tz(tz).format('ddd, MMM D, YYYY · HH:mm')
}

export function formatTime(iso: string, tz: string): string {
  return dayjs(iso).tz(tz).format('HH:mm')
}

/**
 * Format a start/end pair. Collapses to a single line when both ends fall on
 * the same calendar day in the event's zone.
 */
export function formatDateRange(startIso: string, endIso: string, tz: string): string {
  const start = dayjs(startIso).tz(tz)
  const end = dayjs(endIso).tz(tz)
  if (start.isSame(end, 'day')) {
    return `${start.format('ddd, MMM D, YYYY')} · ${start.format('HH:mm')}–${end.format('HH:mm')}`
  }
  return `${start.format('MMM D, HH:mm')} – ${end.format('MMM D, HH:mm')}`
}

/** Calendar date key (YYYY-MM-DD) for an instant, evaluated in a timezone. */
export function toDateKey(iso: string, tz: string): string {
  return dayjs(iso).tz(tz).format('YYYY-MM-DD')
}

/** Event length in whole minutes. */
export function durationMinutes(startIso: string, endIso: string): number {
  return dayjs(endIso).diff(dayjs(startIso), 'minute')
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
export function isWithinInstantRange(target: Dayjs, start: Dayjs, end: Dayjs): boolean {
  return !target.isBefore(start) && !target.isAfter(end)
}

/** Whether two instants land on the same calendar day in the given zone. */
export function isSameLocalDay(aIso: string, bIso: string, tz: string): boolean {
  return toDateKey(aIso, tz) === toDateKey(bIso, tz)
}

/** Convert a UTC instant into a `datetime-local` value in the event's zone. */
export function toLocalInputValue(iso: string, tz: string): string {
  return dayjs(iso).tz(tz).format(LOCAL_INPUT_FORMAT)
}

/**
 * Convert a `datetime-local` value (wall-clock time in the event's zone) back
 * into a UTC ISO instant.
 */
export function fromLocalInputValue(localValue: string, tz: string): string {
  return dayjs.tz(localValue, tz).toISOString()
}
