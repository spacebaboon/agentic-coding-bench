import type { EventRecord } from '../domain/eventTypes'
import { getBookingState } from '../domain/bookingRules'
import { formatDateRange, formatDuration } from '../domain/dateUtils'
import { formatRecurrencePreview, formatRecurrenceSummary } from '../domain/recurrence'
import { BookingSummary } from './BookingSummary'

interface EventListProps {
  events: EventRecord[]
  now?: Date
  pendingBookingId?: string | null
  onEdit: (event: EventRecord) => void
  onBook: (event: EventRecord) => void
}

export function EventList({
  events,
  now = new Date(),
  pendingBookingId,
  onEdit,
  onBook,
}: EventListProps) {
  if (events.length === 0) {
    return <p className="empty-state">No events match the current filters.</p>
  }

  return (
    <ul className="event-list">
      {events.map((event) => {
        const state = getBookingState(event, now)
        const canBook = state.status === 'open' && state.isOpenNow
        const isPending = pendingBookingId === event.id
        const recurrencePreview = formatRecurrencePreview(event)

        return (
          <li key={event.id} className="event-card" data-event-id={event.id}>
            <header className="event-card__header">
              <h3>{event.title}</h3>
              <span className="event-card__category">{event.category}</span>
            </header>

            <p className="event-card__description">{event.description}</p>

            <dl className="event-card__meta">
              <div>
                <dt>When</dt>
                <dd>{formatDateRange(event.startsAt, event.endsAt, event.timezone)}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>{formatDuration(event.startsAt, event.endsAt)}</dd>
              </div>
              <div>
                <dt>Timezone</dt>
                <dd>{event.timezone}</dd>
              </div>
              <div>
                <dt>Capacity</dt>
                <dd>
                  {event.booked} / {event.capacity}
                </dd>
              </div>
              {event.recurrence && (
                <div>
                  <dt>Recurrence</dt>
                  <dd>{formatRecurrenceSummary(event.recurrence)}</dd>
                </div>
              )}
            </dl>

            {event.recurrence && recurrencePreview.length > 0 && (
              <div className="recurrence-preview">
                <p>Upcoming dates</p>
                <ul>
                  {recurrencePreview.map((date) => (
                    <li key={date}>{date}</li>
                  ))}
                </ul>
              </div>
            )}

            <BookingSummary event={event} now={now} />

            <div className="event-card__actions">
              <button type="button" className="link-button" onClick={() => onEdit(event)}>
                Edit
              </button>
              <button
                type="button"
                className="primary-button"
                disabled={!canBook || isPending}
                onClick={() => onBook(event)}
              >
                {isPending ? 'Booking…' : 'Book'}
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
