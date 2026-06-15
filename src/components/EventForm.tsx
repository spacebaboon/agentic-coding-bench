/**
 * Create/edit form for events, built with React Hook Form + Zod.
 *
 * Date fields are edited as `datetime-local` wall-clock values in the chosen
 * timezone and converted to UTC instants on submit. The public props
 * (`initialEvent`, `onSubmit`, `onCancel`) are the component's contract.
 */
import { useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  EVENT_CATEGORIES,
  RECURRENCE_FREQUENCIES,
} from '../domain/eventTypes'
import type { EventCategory, EventDraft, EventRecord, RecurrenceFrequency, RecurrenceSettings } from '../domain/eventTypes'
import { eventValidationSchema } from '../domain/validation'
import type { EventFormValues } from '../domain/validation'
import {
  fromLocalInputValue,
  generateOccurrences,
  toDateKey,
  toLocalInputValue,
} from '../domain/dateUtils'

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
      recurrenceFrequency: '',
      recurrenceEndsAt: '',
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
    recurrenceFrequency: event.recurrence?.frequency ?? '',
    recurrenceEndsAt: event.recurrence?.endsAt
      ? toLocalInputValue(event.recurrence.endsAt, event.timezone)
      : '',
  }
}

export function EventForm({ initialEvent, onSubmit, onCancel }: EventFormProps) {
  const isEdit = Boolean(initialEvent)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    defaultValues: toFormValues(initialEvent),
    resolver: zodResolver(eventValidationSchema),
  })

  const startsAt = useWatch({ control, name: 'startsAt' }) ?? ''
  const endsAt = useWatch({ control, name: 'endsAt' }) ?? ''
  const recurrenceFrequency = useWatch({ control, name: 'recurrenceFrequency' }) ?? ''
  const recurrenceEndsAt = useWatch({ control, name: 'recurrenceEndsAt' }) ?? ''
  const timezone = useWatch({ control, name: 'timezone' }) ?? ''

  const occurrencePreview = useMemo(() => {
    if (!recurrenceFrequency || !startsAt) return []
    const startIso = fromLocalInputValue(startsAt, timezone)
    const endIso = fromLocalInputValue(endsAt || startsAt, timezone)
    const recurrence: RecurrenceSettings = {
      frequency: recurrenceFrequency as RecurrenceFrequency,
    }
    if (recurrenceEndsAt) {
      recurrence.endsAt = fromLocalInputValue(recurrenceEndsAt, timezone)
    }
    return generateOccurrences(startIso, endIso, recurrence, timezone, 5)
  }, [startsAt, endsAt, recurrenceFrequency, recurrenceEndsAt, timezone])

  async function onFormSubmit(values: EventFormValues) {
    const recurrence: RecurrenceSettings | undefined = values.recurrenceFrequency
      ? {
          frequency: values.recurrenceFrequency as RecurrenceFrequency,
          endsAt: values.recurrenceEndsAt
            ? fromLocalInputValue(values.recurrenceEndsAt, values.timezone)
            : undefined,
        }
      : undefined

    const draft: EventDraft = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category as EventCategory,
      timezone: values.timezone,
      startsAt: fromLocalInputValue(values.startsAt, values.timezone),
      endsAt: fromLocalInputValue(values.endsAt, values.timezone),
      bookingOpensAt: fromLocalInputValue(values.bookingOpensAt, values.timezone),
      capacity: Number(values.capacity),
      recurrence,
    }
    await onSubmit(draft)
  }

  const showRecurrence = recurrenceFrequency !== ''

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className="event-form"
      noValidate
      aria-label={isEdit ? 'Edit event' : 'Create event'}
    >
      <label className="field" htmlFor="title">
        <span>Title</span>
        <input id="title" type="text" {...register('title')} aria-describedby={errors.title ? 'title-err' : undefined} />
        {errors.title && <p id="title-err" className="field__error" role="alert">{errors.title.message}</p>}
      </label>

      <label className="field" htmlFor="description">
        <span>Description</span>
        <textarea id="description" rows={3} {...register('description')} aria-describedby={errors.description ? 'description-err' : undefined} />
        {errors.description && <p id="description-err" className="field__error" role="alert">{errors.description.message}</p>}
      </label>

      <div className="field-row">
        <label className="field" htmlFor="category">
          <span>Category</span>
          <select id="category" {...register('category')} aria-describedby={errors.category ? 'category-err' : undefined}>
            <option value="">Select a category</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <p id="category-err" className="field__error" role="alert">{errors.category.message}</p>}
        </label>

        <label className="field" htmlFor="timezone">
          <span>Timezone</span>
          <select id="timezone" {...register('timezone')} aria-describedby={errors.timezone ? 'timezone-err' : undefined}>
            {TIMEZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
          {errors.timezone && <p id="timezone-err" className="field__error" role="alert">{errors.timezone.message}</p>}
        </label>
      </div>

      <div className="field-row">
        <label className="field" htmlFor="startsAt">
          <span>Starts</span>
          <input id="startsAt" type="datetime-local" {...register('startsAt')} aria-describedby={errors.startsAt ? 'startsAt-err' : undefined} />
          {errors.startsAt && <p id="startsAt-err" className="field__error" role="alert">{errors.startsAt.message}</p>}
        </label>

        <label className="field" htmlFor="endsAt">
          <span>Ends</span>
          <input id="endsAt" type="datetime-local" {...register('endsAt')} aria-describedby={errors.endsAt ? 'endsAt-err' : undefined} />
          {errors.endsAt && <p id="endsAt-err" className="field__error" role="alert">{errors.endsAt.message}</p>}
        </label>
      </div>

      <div className="field-row">
        <label className="field" htmlFor="bookingOpensAt">
          <span>Booking opens</span>
          <input id="bookingOpensAt" type="datetime-local" {...register('bookingOpensAt')} aria-describedby={errors.bookingOpensAt ? 'bookingOpensAt-err' : undefined} />
          {errors.bookingOpensAt && <p id="bookingOpensAt-err" className="field__error" role="alert">{errors.bookingOpensAt.message}</p>}
        </label>

        <label className="field" htmlFor="capacity">
          <span>Capacity</span>
          <input id="capacity" type="number" min={1} {...register('capacity')} aria-describedby={errors.capacity ? 'capacity-err' : undefined} />
          {errors.capacity && <p id="capacity-err" className="field__error" role="alert">{errors.capacity.message}</p>}
        </label>
      </div>

      <fieldset className="field-row">
        <legend className="sr-only">Recurrence</legend>
        <label className="field" htmlFor="recurrenceFrequency">
          <span>Recurrence</span>
          <select id="recurrenceFrequency" {...register('recurrenceFrequency')} aria-describedby={errors.recurrenceFrequency ? 'recurrenceFrequency-err' : undefined}>
            <option value="">None (one-time event)</option>
            {RECURRENCE_FREQUENCIES.map((freq) => (
              <option key={freq} value={freq}>
                {freq === 'weekly' ? 'Weekly' : freq === 'biweekly' ? 'Biweekly' : 'Monthly'}
              </option>
            ))}
          </select>
          {errors.recurrenceFrequency && (
            <p id="recurrenceFrequency-err" className="field__error" role="alert">{errors.recurrenceFrequency.message}</p>
          )}
        </label>

        {showRecurrence && (
          <label className="field" htmlFor="recurrenceEndsAt">
            <span>Recurrence ends (optional)</span>
            <input id="recurrenceEndsAt" type="datetime-local" {...register('recurrenceEndsAt')} aria-describedby={errors.recurrenceEndsAt ? 'recurrenceEndsAt-err' : undefined} />
            {errors.recurrenceEndsAt && (
              <p id="recurrenceEndsAt-err" className="field__error" role="alert">{errors.recurrenceEndsAt.message}</p>
            )}
          </label>
        )}
      </fieldset>

      {showRecurrence && occurrencePreview.length > 0 && (
        <div className="recurrence-preview">
          <p className="recurrence-preview__heading">Upcoming occurrences:</p>
          <ol className="recurrence-preview__list">
            {occurrencePreview.map((occ, i) => (
              <li key={i}>{toDateKey(occ.start, timezone)}</li>
            ))}
          </ol>
        </div>
      )}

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
