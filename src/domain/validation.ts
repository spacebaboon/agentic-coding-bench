/**
 * Yup validation schema for the event form. Field names match the Formik
 * values in {@link ../components/EventForm}. Date fields are validated as
 * `datetime-local` strings (wall-clock time in the chosen timezone) before
 * they are converted to UTC instants on submit.
 */
import * as yup from 'yup'
import { EVENT_CATEGORIES } from './eventTypes'

function localToMillis(value: string | undefined): number | null {
  if (!value) return null
  const ms = new Date(value).getTime()
  return Number.isNaN(ms) ? null : ms
}

export const eventValidationSchema = yup.object({
  title: yup
    .string()
    .trim()
    .required('Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be at most 100 characters'),
  description: yup
    .string()
    .trim()
    .max(500, 'Description must be at most 500 characters')
    .default(''),
  category: yup
    .string()
    .oneOf(EVENT_CATEGORIES, 'Choose a category')
    .required('Category is required'),
  timezone: yup.string().trim().required('Timezone is required'),
  startsAt: yup.string().required('Start date is required'),
  endsAt: yup
    .string()
    .required('End date is required')
    .test('after-start', 'End must be after the start', function (value) {
      const start = localToMillis(this.parent.startsAt)
      const end = localToMillis(value)
      if (start === null || end === null) return true
      return end > start
    }),
  bookingOpensAt: yup
    .string()
    .required('Booking-open date is required')
    .test('before-start', 'Booking must open before the event starts', function (value) {
      const start = localToMillis(this.parent.startsAt)
      const opens = localToMillis(value)
      if (start === null || opens === null) return true
      return opens <= start
    }),
  capacity: yup
    .number()
    .typeError('Capacity must be a number')
    .required('Capacity is required')
    .integer('Capacity must be a whole number')
    .min(1, 'Capacity must be at least 1')
    .max(10000, 'Capacity must be at most 10000'),
})

export type EventFormValues = yup.InferType<typeof eventValidationSchema>
