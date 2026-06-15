/**
 * Zod validation schema for the event form. Field names match the
 * values in {@link ../components/EventForm}. Date fields are validated as
 * `datetime-local` strings (wall-clock time in the chosen timezone) before
 * they are converted to UTC instants on submit.
 */
import { z } from 'zod'
import { EVENT_CATEGORIES } from './eventTypes'
import type { EventCategory } from './eventTypes'

function localToMillis(value: string | undefined): number | null {
  if (!value) return null
  const ms = new Date(value).getTime()
  return Number.isNaN(ms) ? null : ms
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
      .refine(
        (val) => EVENT_CATEGORIES.includes(val as EventCategory),
        { message: 'Choose a category' }
      ),
    timezone: z.string().trim().min(1, 'Timezone is required'),
    startsAt: z.string().min(1, 'Start date is required'),
    endsAt: z.string().min(1, 'End date is required'),
    bookingOpensAt: z.string().min(1, 'Booking-open date is required'),
    capacity: z
      .string()
      .min(1, 'Capacity is required')
      .refine(
        (val) => {
          const num = Number(val)
          return !isNaN(num)
        },
        { message: 'Capacity must be a number' }
      )
      .refine(
        (val) => {
          const num = Number(val)
          return Number.isInteger(num)
        },
        { message: 'Capacity must be a whole number' }
      )
      .refine(
        (val) => {
          const num = Number(val)
          return num >= 1
        },
        { message: 'Capacity must be at least 1' }
      )
      .refine(
        (val) => {
          const num = Number(val)
          return num <= 10000
        },
        { message: 'Capacity must be at most 10000' }
      ),
  })
  .superRefine((data, ctx) => {
    if (data.startsAt) {
      const start = localToMillis(data.startsAt)

      if (data.endsAt) {
        const end = localToMillis(data.endsAt)
        if (start !== null && end !== null && end <= start) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'End must be after the start',
            path: ['endsAt'],
          })
        }
      }

      if (data.bookingOpensAt) {
        const opens = localToMillis(data.bookingOpensAt)
        if (start !== null && opens !== null && opens > start) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Booking must open before the event starts',
            path: ['bookingOpensAt'],
          })
        }
      }
    }
  })

export type EventFormValues = z.infer<typeof eventValidationSchema>

