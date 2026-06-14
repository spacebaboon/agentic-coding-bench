/**
 * Create/edit form for events, built with React Hook Form + Zod.
 *
 * Date fields are edited as `datetime-local` wall-clock values in the chosen
 * timezone and converted to UTC instants on submit. The public props
 * (`initialEvent`, `onSubmit`, `onCancel`) are the component's contract.
 */
import { useForm, useWatch } from 'react-hook-form'
import { EVENT_CATEGORIES } from '../domain/eventTypes'
import type { EventCategory, EventDraft, EventRecord } from '../domain/eventTypes'
import { eventValidationSchema } from '../domain/validation'
import type { EventFormValues } from '../domain/validation'
import { fromLocalInputValue, toLocalInputValue } from '../domain/dateUtils'
import { formatRecurrencePreview, formatRecurrenceSummary } from '../domain/recurrence'

const TIMEZONES = [
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
  'UTC',
]

const DEFAULT_TIMEZONE = 'Europe/London'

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
      recurrenceEnabled: false,
      recurrenceIntervalWeeks: '1',
      recurrenceCount: '4',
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
    recurrenceEnabled: Boolean(event.recurrence),
    recurrenceIntervalWeeks: String(event.recurrence?.intervalWeeks ?? 1),
    recurrenceCount: String(event.recurrence?.count ?? 4),
  }
}

export function EventForm({ initialEvent, onSubmit, onCancel }: EventFormProps) {
  const isEdit = Boolean(initialEvent)
  const {
    register,
    handleSubmit: submitForm,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    defaultValues: toFormValues(initialEvent),
    resolver: (values) => {
      const result = eventValidationSchema.safeParse(values)
      if (result.success) {
        if (initialEvent && Number(result.data.capacity) < initialEvent.booked) {
          return {
            values: {},
            errors: {
              capacity: {
                type: 'min',
                message: 'Capacity cannot be below booked attendees',
              },
            },
          }
        }
        return { values: result.data, errors: {} }
      }

      return {
        values: {},
        errors: result.error.issues.reduce<Record<string, { type: string; message: string }>>(
          (fieldErrors, issue) => {
            const fieldName = issue.path[0]
            if (typeof fieldName === 'string' && !fieldErrors[fieldName]) {
              fieldErrors[fieldName] = { type: issue.code, message: issue.message }
            }
            return fieldErrors
          },
          {},
        ),
      }
    },
  })
  const values = useWatch({ control })
  const recurrencePreview = getRecurrencePreview(values)

  async function handleSubmit(values: EventFormValues) {
    const draft: EventDraft = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category as EventCategory,
      timezone: values.timezone,
      startsAt: fromLocalInputValue(values.startsAt, values.timezone),
      endsAt: fromLocalInputValue(values.endsAt, values.timezone),
      bookingOpensAt: fromLocalInputValue(values.bookingOpensAt, values.timezone),
      capacity: Number(values.capacity),
      recurrence: values.recurrenceEnabled
        ? {
            frequency: 'weekly',
            intervalWeeks: Number(values.recurrenceIntervalWeeks),
            count: Number(values.recurrenceCount),
          }
        : undefined,
    }
    try {
      await onSubmit(draft)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not save event'
      setError('root', { type: 'submit', message })
    }
  }

  return (
    <form
      className="event-form"
      noValidate
      aria-label={isEdit ? 'Edit event' : 'Create event'}
      onSubmit={submitForm(handleSubmit)}
    >
      {errors.root && (
        <p className="app__error" role="alert">
          {errors.root.message}
        </p>
      )}

      <label className="field" htmlFor="title">
        <span>Title</span>
        <input id="title" type="text" {...register('title')} />
        {errors.title && <p className="field__error">{errors.title.message}</p>}
      </label>

      <label className="field" htmlFor="description">
        <span>Description</span>
        <textarea id="description" rows={3} {...register('description')} />
        {errors.description && <p className="field__error">{errors.description.message}</p>}
      </label>

      <div className="field-row">
        <label className="field" htmlFor="category">
          <span>Category</span>
          <select id="category" {...register('category')}>
            <option value="">Select a category</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <p className="field__error">{errors.category.message}</p>}
        </label>

        <label className="field" htmlFor="timezone">
          <span>Timezone</span>
          <select id="timezone" {...register('timezone')}>
            {TIMEZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
          {errors.timezone && <p className="field__error">{errors.timezone.message}</p>}
        </label>
      </div>

      <div className="field-row">
        <label className="field" htmlFor="startsAt">
          <span>Starts</span>
          <input id="startsAt" type="datetime-local" {...register('startsAt')} />
          {errors.startsAt && <p className="field__error">{errors.startsAt.message}</p>}
        </label>

        <label className="field" htmlFor="endsAt">
          <span>Ends</span>
          <input id="endsAt" type="datetime-local" {...register('endsAt')} />
          {errors.endsAt && <p className="field__error">{errors.endsAt.message}</p>}
        </label>
      </div>

      <div className="field-row">
        <label className="field" htmlFor="bookingOpensAt">
          <span>Booking opens</span>
          <input id="bookingOpensAt" type="datetime-local" {...register('bookingOpensAt')} />
          {errors.bookingOpensAt && <p className="field__error">{errors.bookingOpensAt.message}</p>}
        </label>

        <label className="field" htmlFor="capacity">
          <span>Capacity</span>
          <input id="capacity" type="number" min={Math.max(1, initialEvent?.booked ?? 1)} {...register('capacity')} />
          {errors.capacity && <p className="field__error">{errors.capacity.message}</p>}
        </label>
      </div>

      <fieldset className="event-form__section">
        <legend>Recurrence</legend>
        <label className="field field--inline" htmlFor="recurrenceEnabled">
          <input id="recurrenceEnabled" type="checkbox" {...register('recurrenceEnabled')} />
          <span>Repeat weekly</span>
        </label>

        {values.recurrenceEnabled && (
          <>
            <div className="field-row">
              <label className="field" htmlFor="recurrenceIntervalWeeks">
                <span>Repeat every</span>
                <input
                  id="recurrenceIntervalWeeks"
                  type="number"
                  min={1}
                  max={52}
                  {...register('recurrenceIntervalWeeks')}
                />
                {errors.recurrenceIntervalWeeks && (
                  <p className="field__error">{errors.recurrenceIntervalWeeks.message}</p>
                )}
              </label>

              <label className="field" htmlFor="recurrenceCount">
                <span>Occurrences</span>
                <input id="recurrenceCount" type="number" min={2} max={52} {...register('recurrenceCount')} />
                {errors.recurrenceCount && <p className="field__error">{errors.recurrenceCount.message}</p>}
              </label>
            </div>

            {recurrencePreview.length > 0 && (
              <div className="recurrence-preview">
                <p>{formatRecurrenceSummary(recurrencePreview[0].recurrence)}</p>
                <ul>
                  {recurrencePreview.map((item) => (
                    <li key={item.instant}>{item.label}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </fieldset>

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
    </form>
  )
}

function getRecurrencePreview(values: Partial<EventFormValues>) {
  if (!values.recurrenceEnabled || !values.startsAt || !values.timezone) return []

  const recurrence = {
    frequency: 'weekly' as const,
    intervalWeeks: Number(values.recurrenceIntervalWeeks ?? ''),
    count: Number(values.recurrenceCount ?? ''),
  }
  if (
    !Number.isInteger(recurrence.intervalWeeks) ||
    recurrence.intervalWeeks < 1 ||
    !Number.isInteger(recurrence.count) ||
    recurrence.count < 1
  ) {
    return []
  }

  try {
    const startsAt = fromLocalInputValue(values.startsAt, values.timezone)
    const event = {
      id: 'preview',
      title: '',
      description: '',
      category: 'workshop' as EventCategory,
      startsAt,
      endsAt: startsAt,
      timezone: values.timezone,
      capacity: 1,
      booked: 0,
      bookingOpensAt: startsAt,
      recurrence,
    }

    return formatRecurrencePreview(event).map((label, index) => ({
      instant: `${startsAt}-${index}`,
      label,
      recurrence,
    }))
  } catch {
    return []
  }
}
