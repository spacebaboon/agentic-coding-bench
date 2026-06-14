/**
 * A fake, in-memory API layer. Every call is async with a small latency so the
 * UI exercises real loading/error states, mirroring a network-backed service.
 */
import type { EventDraft, EventRecord } from '../domain/eventTypes'
import { assertBookable } from '../domain/bookingRules'
import { seedEvents } from './fixtures'

const LATENCY_MS = 120

let store: EventRecord[] = clone(seedEvents)
let nextId = 1

function clone(events: readonly EventRecord[]): EventRecord[] {
  return events.map((event) => ({ ...event, recurrence: event.recurrence ? { ...event.recurrence } : undefined }))
}

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), LATENCY_MS)
  })
}

function generateId(): string {
  return `evt-${Date.now().toString(36)}-${nextId++}`
}

export function listEvents(): Promise<EventRecord[]> {
  return delay(clone(store))
}

export function getEvent(id: string): Promise<EventRecord | undefined> {
  const found = store.find((event) => event.id === id)
  return delay(found ? clone([found])[0] : undefined)
}

export function createEvent(draft: EventDraft): Promise<EventRecord> {
  const event: EventRecord = { id: generateId(), booked: 0, ...draft }
  store = [...store, event]
  return delay(clone([event])[0])
}

export function updateEvent(id: string, draft: EventDraft): Promise<EventRecord> {
  const index = store.findIndex((event) => event.id === id)
  if (index === -1) {
    return Promise.reject(new Error(`Event ${id} not found`))
  }
  if (draft.capacity < store[index].booked) {
    return Promise.reject(new Error('Capacity cannot be below booked attendees'))
  }
  const updated: EventRecord = { ...store[index], ...draft }
  store = store.map((event) => (event.id === id ? updated : event))
  return delay(clone([updated])[0])
}

/**
 * Book a single seat. Runs the same submit-time guard the real backend would,
 * keeping client-side availability and backend-style validation aligned.
 */
export function bookEvent(id: string, now: Date = new Date()): Promise<EventRecord> {
  const event = store.find((candidate) => candidate.id === id)
  if (!event) {
    return Promise.reject(new Error(`Event ${id} not found`))
  }
  try {
    assertBookable(event, now)
  } catch (error) {
    return Promise.reject(error)
  }
  const updated: EventRecord = { ...event, booked: event.booked + 1 }
  store = store.map((candidate) => (candidate.id === id ? updated : candidate))
  return delay(clone([updated])[0])
}

/** Reset the in-memory store back to the seed data. Used by tests. */
export function resetStore(): void {
  store = clone(seedEvents)
  nextId = 1
}
