/**
 * Create/edit form for events, built with React Hook Form + Zod.
 *
 * Date fields are edited as `datetime-local` wall-clock values in the chosen
 * timezone and converted to UTC instants on submit. The public props
 * (`initialEvent`, `onSubmit`, `onCancel`) are the component's contract.
 */
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EVENT_CATEGORIES } from '../domain/eventTypes'
import type { EventCategory, EventDraft, EventRecord } from '../domain/eventTypes'
import { eventValidationSchema } from '../domain/validation'
import type { EventFormValues } from '../domain/validation'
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

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventValidationSchema),
    defaultValues: toFormValues(initialEvent),
  })

  async function handleFormSubmit(values: EventFormValues) {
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
    await onSubmit(draft)
  }

  return (
    <form
      className="event-form"
      noValidate
      aria-label={isEdit ? 'Edit event' : 'Create event'}
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <label className="field" htmlFor="title">
        <span>Title</span>
        <input id="title" type="text" {...register('title')} />
        {errors.title?.message && (
          <p className="field__error">{errors.title.message}</p>
        )}
      </label>

      <label className="field" htmlFor="description">
        <span>Description</span>
        <textarea id="description" rows={3} {...register('description')} />
        {errors.description?.message && (
          <p className="field__error">{errors.description.message}</p>
        )}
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
          {errors.category?.message && (
            <p className="field__error">{errors.category.message}</p>
          )}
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
          {errors.timezone?.message && (
            <p className="field__error">{errors.timezone.message}</p>
          )}
        </label>
      </div>

      <div className="field-row">
        <label className="field" htmlFor="startsAt">
          <span>Starts</span>
          <input id="startsAt" type="datetime-local" {...register('startsAt')} />
          {errors.startsAt?.message && (
            <p className="field__error">{errors.startsAt.message}</p>
          )}
        </label>

        <label className="field" htmlFor="endsAt">
          <span>Ends</span>
          <input id="endsAt" type="datetime-local" {...register('endsAt')} />
          {errors.endsAt?.message && (
            <p className="field__error">{errors.endsAt.message}</p>
          )}
        </label>
      </div>

      <div className="field-row">
        <label className="field" htmlFor="bookingOpensAt">
          <span>Booking opens</span>
          <input id="bookingOpensAt" type="datetime-local" {...register('bookingOpensAt')} />
          {errors.bookingOpensAt?.message && (
            <p className="field__error">{errors.bookingOpensAt.message}</p>
          )}
        </label>

        <label className="field" htmlFor="capacity">
          <span>Capacity</span>
          <input id="capacity" type="number" min={1} {...register('capacity')} />
          {errors.capacity?.message && (
            <p className="field__error">{errors.capacity.message}</p>
          )}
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
    </form>
  )
}
