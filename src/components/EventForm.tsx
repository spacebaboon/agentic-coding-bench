/**
 * Create/edit form for events, built with Formik + Yup.
 *
 * Date fields are edited as `datetime-local` wall-clock values in the chosen
 * timezone and converted to UTC instants on submit. The public props
 * (`initialEvent`, `onSubmit`, `onCancel`) are the component's contract.
 */
import { ErrorMessage, Field, Form, Formik } from 'formik'
import type { FormikHelpers } from 'formik'
import { EVENT_CATEGORIES } from '../domain/eventTypes'
import type { EventCategory, EventDraft, EventRecord } from '../domain/eventTypes'
import { eventValidationSchema } from '../domain/validation'
import { fromLocalInputValue, toLocalInputValue } from '../domain/dateUtils'

const TIMEZONES = [
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
  'UTC',
]

const DEFAULT_TIMEZONE = 'Europe/London'

interface EventFormValues {
  title: string
  description: string
  category: '' | EventCategory
  timezone: string
  startsAt: string
  endsAt: string
  bookingOpensAt: string
  capacity: string
}

export interface EventFormProps {
  initialEvent?: EventRecord
  onSubmit: (draft: EventDraft) => Promise<void> | void
  onCancel?: () => void
}

function toFormValues(event: EventRecord | undefined): EventFormValues {
  if (!event) {
    return {
      title: '',
      description: '',
      category: '',
      timezone: DEFAULT_TIMEZONE,
      startsAt: '',
      endsAt: '',
      bookingOpensAt: '',
      capacity: '',
    }
  }
  return {
    title: event.title,
    description: event.description,
    category: event.category,
    timezone: event.timezone,
    startsAt: toLocalInputValue(event.startsAt, event.timezone),
    endsAt: toLocalInputValue(event.endsAt, event.timezone),
    bookingOpensAt: toLocalInputValue(event.bookingOpensAt, event.timezone),
    capacity: String(event.capacity),
  }
}

export function EventForm({ initialEvent, onSubmit, onCancel }: EventFormProps) {
  const isEdit = Boolean(initialEvent)

  async function handleSubmit(
    values: EventFormValues,
    helpers: FormikHelpers<EventFormValues>,
  ) {
    const draft: EventDraft = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category as EventCategory,
      timezone: values.timezone,
      startsAt: fromLocalInputValue(values.startsAt, values.timezone),
      endsAt: fromLocalInputValue(values.endsAt, values.timezone),
      bookingOpensAt: fromLocalInputValue(values.bookingOpensAt, values.timezone),
      capacity: Number(values.capacity),
    }
    try {
      await onSubmit(draft)
    } finally {
      helpers.setSubmitting(false)
    }
  }

  return (
    <Formik
      initialValues={toFormValues(initialEvent)}
      validationSchema={eventValidationSchema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting }) => (
        <Form className="event-form" noValidate aria-label={isEdit ? 'Edit event' : 'Create event'}>
          <label className="field" htmlFor="title">
            <span>Title</span>
            <Field id="title" name="title" type="text" />
            <ErrorMessage name="title" component="p" className="field__error" />
          </label>

          <label className="field" htmlFor="description">
            <span>Description</span>
            <Field id="description" name="description" as="textarea" rows={3} />
            <ErrorMessage name="description" component="p" className="field__error" />
          </label>

          <div className="field-row">
            <label className="field" htmlFor="category">
              <span>Category</span>
              <Field id="category" name="category" as="select">
                <option value="">Select a category</option>
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Field>
              <ErrorMessage name="category" component="p" className="field__error" />
            </label>

            <label className="field" htmlFor="timezone">
              <span>Timezone</span>
              <Field id="timezone" name="timezone" as="select">
                {TIMEZONES.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </Field>
              <ErrorMessage name="timezone" component="p" className="field__error" />
            </label>
          </div>

          <div className="field-row">
            <label className="field" htmlFor="startsAt">
              <span>Starts</span>
              <Field id="startsAt" name="startsAt" type="datetime-local" />
              <ErrorMessage name="startsAt" component="p" className="field__error" />
            </label>

            <label className="field" htmlFor="endsAt">
              <span>Ends</span>
              <Field id="endsAt" name="endsAt" type="datetime-local" />
              <ErrorMessage name="endsAt" component="p" className="field__error" />
            </label>
          </div>

          <div className="field-row">
            <label className="field" htmlFor="bookingOpensAt">
              <span>Booking opens</span>
              <Field id="bookingOpensAt" name="bookingOpensAt" type="datetime-local" />
              <ErrorMessage name="bookingOpensAt" component="p" className="field__error" />
            </label>

            <label className="field" htmlFor="capacity">
              <span>Capacity</span>
              <Field id="capacity" name="capacity" type="number" min={1} />
              <ErrorMessage name="capacity" component="p" className="field__error" />
            </label>
          </div>

          <div className="event-form__actions">
            {onCancel && (
              <button type="button" className="link-button" onClick={onCancel}>
                Cancel
              </button>
            )}
            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create event'}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  )
}
