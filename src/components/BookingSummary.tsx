import type { BookingStatus, EventRecord } from '../domain/eventTypes'
import { getBookingState } from '../domain/bookingRules'
import { formatDateTime } from '../domain/dateUtils'

interface BookingSummaryProps {
  event: EventRecord
  now?: Date
}

const STATUS_LABEL: Record<BookingStatus, string> = {
  open: 'Open',
  closed: 'Closed',
  full: 'Full',
}

/** Shows the derived booking state for an event: status, free slots, window. */
export function BookingSummary({ event, now = new Date() }: BookingSummaryProps) {
  const state = getBookingState(event, now)
  const slotLabel = state.slotsAvailable === 1 ? 'slot' : 'slots'

  return (
    <div className="booking-summary" data-status={state.status}>
      <span className={`badge badge-${state.status}`}>{STATUS_LABEL[state.status]}</span>
      <span className="booking-summary__slots">
        {state.slotsAvailable} {slotLabel} available
      </span>
      <span className="booking-summary__window">
        Booking until {formatDateTime(event.endsAt, event.timezone)}
      </span>
    </div>
  )
}
