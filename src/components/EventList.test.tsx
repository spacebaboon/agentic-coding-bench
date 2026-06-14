import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../test/renderWithProviders'
import { makeEvent } from '../test/fixtures'
import { EventList } from './EventList'

describe('EventList', () => {
  it('shows recurrence settings and preview dates for recurring events', () => {
    renderWithProviders(
      <EventList
        events={[
          makeEvent({
            recurrence: { frequency: 'weekly', intervalWeeks: 2, count: 3 },
          }),
        ]}
        onEdit={vi.fn()}
        onBook={vi.fn()}
      />,
    )

    expect(screen.getByText('Every 2 weeks, 3 occurrences')).toBeTruthy()
    expect(screen.getByText('Upcoming dates')).toBeTruthy()
    expect(screen.getByText('Sun, May 10, 2026 · 10:00')).toBeTruthy()
    expect(screen.getByText('Sun, May 24, 2026 · 10:00')).toBeTruthy()
  })
})
