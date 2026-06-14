import { useEffect, useState } from 'react'
import type { EventDraft, EventRecord } from '../domain/eventTypes'
import { BookingError } from '../domain/bookingRules'
import { useEvents } from '../hooks/useEvents'
import { useEventFilters } from '../hooks/useEventFilters'
import { EventFilters } from '../components/EventFilters'
import { EventList } from '../components/EventList'
import { EventForm } from '../components/EventForm'
import { CREATE_VIEW, LIST_VIEW, editView } from './routes'
import type { View } from './routes'

export default function App() {
  const { events, isLoading, error, createEvent, updateEvent, bookEvent } = useEvents()
  const [now, setNow] = useState(() => new Date())
  const filters = useEventFilters(events, now)

  const [view, setView] = useState<View>(LIST_VIEW)
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const editingEvent =
    view.name === 'edit' ? events.find((event) => event.id === view.eventId) : undefined

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  async function handleCreate(draft: EventDraft) {
    await createEvent(draft)
    setFeedback('Event created')
    setView(LIST_VIEW)
  }

  async function handleUpdate(id: string, draft: EventDraft) {
    await updateEvent(id, draft)
    setFeedback('Event updated')
    setView(LIST_VIEW)
  }

  async function handleBook(event: EventRecord) {
    setPendingBookingId(event.id)
    setFeedback(null)
    try {
      await bookEvent(event.id)
      setFeedback(`Booked a slot for "${event.title}"`)
    } catch (err) {
      const message = err instanceof BookingError ? err.message : 'Could not complete booking'
      setFeedback(`Booking failed: ${message}`)
    } finally {
      setPendingBookingId(null)
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Event Booking Admin</h1>
        {view.name === 'list' ? (
          <button type="button" className="primary-button" onClick={() => setView(CREATE_VIEW)}>
            New event
          </button>
        ) : (
          <button type="button" className="link-button" onClick={() => setView(LIST_VIEW)}>
            Back to events
          </button>
        )}
      </header>

      {feedback && (
        <p className="app__feedback" role="status">
          {feedback}
        </p>
      )}

      {view.name === 'list' && (
        <main className="app__main">
          <EventFilters
            filters={filters.filters}
            totalCount={filters.totalCount}
            visibleCount={filters.visibleEvents.length}
            onSearch={filters.setSearch}
            onCategory={filters.setCategory}
            onStatus={filters.setStatus}
            onOnlyBookable={filters.setOnlyBookable}
            onReset={filters.reset}
          />

          {isLoading && <p className="app__loading">Loading events…</p>}
          {error && <p className="app__error">{error}</p>}
          {!isLoading && !error && (
            <EventList
              events={filters.visibleEvents}
              now={now}
              pendingBookingId={pendingBookingId}
              onEdit={(event) => setView(editView(event.id))}
              onBook={handleBook}
            />
          )}
        </main>
      )}

      {view.name === 'create' && (
        <main className="app__main">
          <h2>Create event</h2>
          <EventForm onSubmit={handleCreate} onCancel={() => setView(LIST_VIEW)} />
        </main>
      )}

      {view.name === 'edit' && editingEvent && (
        <main className="app__main">
          <h2>Edit event</h2>
          <EventForm
            initialEvent={editingEvent}
            onSubmit={(draft) => handleUpdate(editingEvent.id, draft)}
            onCancel={() => setView(LIST_VIEW)}
          />
        </main>
      )}

      {view.name === 'edit' && !editingEvent && (
        <main className="app__main">
          <p className="app__error">That event no longer exists.</p>
        </main>
      )}
    </div>
  )
}
