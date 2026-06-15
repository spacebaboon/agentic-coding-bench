/**
 * Zod validation schema for the event form. Field names match the React Hook
 * Form values in {@link ../components/EventForm}. Date fields are validated as
 * `datetime-local` strings (wall-clock time in the chosen timezone) before
 * they are converted to UTC instants on submit.
 */
import { Temporal } from '@js-temporal/polyfill'
import { z } from 'zod'
import { EVENT_CATEGORIES, RECURRENCE_FREQUENCIES } from './eventTypes'

function localToMillis(value: string | undefined, tz: string): number | null {
  if (!value) return null
  try {
    const [datePart, timePart] = value.split('T')
    const [year, month, day] = datePart.split('-').map(Number)
    const [hour, minute] = timePart.split(':').map(Number)
    return Temporal.ZonedDateTime.from(
      { year, month, day, hour, minute, timeZone: tz },
      { disambiguation: 'later' },
    ).epochMilliseconds
  } catch {
    return null
  }
}

export const eventValidationSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title is required')
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title must be at most 100 characters'),
    description: z
      .string()
      .trim()
      .max(500, 'Description must be at most 500 characters'),
    category: z
      .string()
      .min(1, 'Category is required')
      .refine((val) => (EVENT_CATEGORIES as readonly string[]).includes(val), {
        message: 'Choose a category',
      }),
    timezone: z.string().trim().min(1, 'Timezone is required'),
    startsAt: z.string().min(1, 'Start date is required'),
    endsAt: z.string().min(1, 'End date is required'),
    bookingOpensAt: z.string().min(1, 'Booking-open date is required'),
    capacity: z
      .string()
      .min(1, 'Capacity is required')
      .refine((val) => !isNaN(Number(val)), 'Capacity must be a number')
      .refine((val) => Number.isInteger(Number(val)), 'Capacity must be a whole number')
      .refine((val) => Number(val) >= 1, 'Capacity must be at least 1')
      .refine((val) => Number(val) <= 10000, 'Capacity must be at most 10000'),
    recurrenceFrequency: z
      .string()
      .refine(
        (val) => val === '' || (RECURRENCE_FREQUENCIES as readonly string[]).includes(val),
        { message: 'Choose a valid frequency' },
      ),
    recurrenceEndsAt: z.string(),
  })
  .refine(
    (data) => {
      const start = localToMillis(data.startsAt, data.timezone)
      const end = localToMillis(data.endsAt, data.timezone)
      if (start === null || end === null) return true
      return end > start
    },
    { message: 'End must be after the start', path: ['endsAt'] },
  )
  .refine(
    (data) => {
      const start = localToMillis(data.startsAt, data.timezone)
      const opens = localToMillis(data.bookingOpensAt, data.timezone)
      if (start === null || opens === null) return true
      return opens <= start
    },
    { message: 'Booking must open before the event starts', path: ['bookingOpensAt'] },
  )
  .refine(
    (data) => {
      if (!data.recurrenceFrequency || !data.recurrenceEndsAt || !data.startsAt) return true
      const end = localToMillis(data.recurrenceEndsAt, data.timezone)
      const start = localToMillis(data.startsAt, data.timezone)
      if (end === null || start === null) return true
      return end >= start
    },
    { message: 'Recurrence end must be on or after the start date', path: ['recurrenceEndsAt'] },
  )

export interface EventFormValues {
  title: string
  description: string
  category: string
  timezone: string
  startsAt: string
  endsAt: string
  bookingOpensAt: string
  capacity: string
  recurrenceFrequency: string
  recurrenceEndsAt: string
}
