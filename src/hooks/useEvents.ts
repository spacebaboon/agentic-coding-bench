/**
 * Loads events from the fake API and exposes mutation helpers. Keeps a local
 * cache so the list updates immediately after create/update/book.
 */
import { useCallback, useEffect, useState } from 'react'
import type { EventDraft, EventRecord } from '../domain/eventTypes'
import * as eventApi from '../api/eventApi'

export interface UseEventsResult {
  events: EventRecord[]
  isLoading: boolean
  error: string | null
  reload: () => Promise<void>
  createEvent: (draft: EventDraft) => Promise<EventRecord>
  updateEvent: (id: string, draft: EventDraft) => Promise<EventRecord>
  bookEvent: (id: string) => Promise<EventRecord>
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong'
}

export function useEvents(): UseEventsResult {
  const [events, setEvents] = useState<EventRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setEvents(await eventApi.listEvents())
    } catch (err) {
      setError(toMessage(err))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    eventApi
      .listEvents()
      .then((loaded) => {
        if (!cancelled) {
          setEvents(loaded)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(toMessage(err))
          setIsLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const upsert = useCallback((event: EventRecord) => {
    setEvents((current) => {
      const exists = current.some((candidate) => candidate.id === event.id)
      return exists
        ? current.map((candidate) => (candidate.id === event.id ? event : candidate))
        : [...current, event]
    })
  }, [])

  const createEvent = useCallback(
    async (draft: EventDraft) => {
      const created = await eventApi.createEvent(draft)
      upsert(created)
      return created
    },
    [upsert],
  )

  const updateEvent = useCallback(
    async (id: string, draft: EventDraft) => {
      const updated = await eventApi.updateEvent(id, draft)
      upsert(updated)
      return updated
    },
    [upsert],
  )

  const bookEvent = useCallback(
    async (id: string) => {
      const booked = await eventApi.bookEvent(id)
      upsert(booked)
      return booked
    },
    [upsert],
  )

  return { events, isLoading, error, reload, createEvent, updateEvent, bookEvent }
}
