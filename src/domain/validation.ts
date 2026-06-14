/**
 * Zod validation schema for the event form. Date fields are validated as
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

function isEventCategory(value: string): value is EventCategory {
  return EVENT_CATEGORIES.includes(value as EventCategory)
}

function capacityValue(value: string): number | null {
  if (value === '') return null
  const capacity = Number(value)
  return Number.isNaN(capacity) ? null : capacity
}

function addNumericFieldIssue(
  ctx: z.RefinementCtx,
  field: 'recurrenceIntervalWeeks' | 'recurrenceCount',
  message: string,
) {
  ctx.addIssue({ code: 'custom', path: [field], message })
}

export const eventValidationSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title is required')
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title must be at most 100 characters'),
    description: z.string().trim().max(500, 'Description must be at most 500 characters'),
    category: z
      .string()
      .min(1, 'Category is required')
      .refine(isEventCategory, 'Choose a category'),
    timezone: z.string().trim().min(1, 'Timezone is required'),
    startsAt: z.string().min(1, 'Start date is required'),
    endsAt: z.string().min(1, 'End date is required'),
    bookingOpensAt: z.string().min(1, 'Booking-open date is required'),
    recurrenceEnabled: z.boolean(),
    recurrenceIntervalWeeks: z.string(),
    recurrenceCount: z.string(),
    capacity: z
      .string()
      .min(1, 'Capacity is required')
      .refine((value) => capacityValue(value) !== null, 'Capacity must be a number')
      .refine((value) => {
        const capacity = capacityValue(value)
        return capacity === null || Number.isInteger(capacity)
      }, 'Capacity must be a whole number')
      .refine((value) => {
        const capacity = capacityValue(value)
        return capacity === null || capacity >= 1
      }, 'Capacity must be at least 1')
      .refine((value) => {
        const capacity = capacityValue(value)
        return capacity === null || capacity <= 10000
      }, 'Capacity must be at most 10000'),
  })
  .superRefine((values, ctx) => {
    if (!values.recurrenceEnabled) return

    const interval = capacityValue(values.recurrenceIntervalWeeks)
    if (values.recurrenceIntervalWeeks === '') {
      addNumericFieldIssue(ctx, 'recurrenceIntervalWeeks', 'Repeat interval is required')
    } else if (interval === null) {
      addNumericFieldIssue(ctx, 'recurrenceIntervalWeeks', 'Repeat interval must be a number')
    } else if (!Number.isInteger(interval)) {
      addNumericFieldIssue(ctx, 'recurrenceIntervalWeeks', 'Repeat interval must be a whole number')
    } else if (interval < 1) {
      addNumericFieldIssue(ctx, 'recurrenceIntervalWeeks', 'Repeat interval must be at least 1')
    } else if (interval > 52) {
      addNumericFieldIssue(ctx, 'recurrenceIntervalWeeks', 'Repeat interval must be at most 52')
    }

    const count = capacityValue(values.recurrenceCount)
    if (values.recurrenceCount === '') {
      addNumericFieldIssue(ctx, 'recurrenceCount', 'Occurrence count is required')
    } else if (count === null) {
      addNumericFieldIssue(ctx, 'recurrenceCount', 'Occurrence count must be a number')
    } else if (!Number.isInteger(count)) {
      addNumericFieldIssue(ctx, 'recurrenceCount', 'Occurrence count must be a whole number')
    } else if (count < 2) {
      addNumericFieldIssue(ctx, 'recurrenceCount', 'Occurrence count must be at least 2')
    } else if (count > 52) {
      addNumericFieldIssue(ctx, 'recurrenceCount', 'Occurrence count must be at most 52')
    }
  })
  .refine(
    (values) => {
      const start = localToMillis(values.startsAt)
      const end = localToMillis(values.endsAt)
      if (start === null || end === null) return true
      return end > start
    },
    { message: 'End must be after the start', path: ['endsAt'] },
  )
  .refine(
    (values) => {
      const start = localToMillis(values.startsAt)
      const opens = localToMillis(values.bookingOpensAt)
      if (start === null || opens === null) return true
      return opens <= start
    },
    { message: 'Booking must open before the event starts', path: ['bookingOpensAt'] },
  )

export type EventFormValues = z.input<typeof eventValidationSchema>
