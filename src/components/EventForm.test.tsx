import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '../test/renderWithProviders'
import { EventForm } from './EventForm'
import { makeEvent } from '../test/fixtures'

function fillField(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('EventForm', () => {
  it('renders the create form with empty fields', () => {
    renderWithProviders(<EventForm onSubmit={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Create event' })).toBeTruthy()
    expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('')
  })

  it('shows validation errors when submitting an empty form', async () => {
    const onSubmit = vi.fn()
    renderWithProviders(<EventForm onSubmit={onSubmit} />)

    fireEvent.click(screen.getByRole('button', { name: 'Create event' }))

    expect(await screen.findByText('Title is required')).toBeTruthy()
    expect(await screen.findByText('Category is required')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not show errors before the user interacts', () => {
    renderWithProviders(<EventForm onSubmit={vi.fn()} />)
    expect(screen.queryByText('Title is required')).toBeNull()
  })

  it('converts datetime-local values to UTC instants on submit', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderWithProviders(<EventForm onSubmit={onSubmit} />)

    fillField('Title', 'Launch Party')
    fillField('Description', 'A celebration')
    fillField('Category', 'workshop')
    fillField('Timezone', 'Europe/London')
    fillField('Starts', '2026-05-10T09:00')
    fillField('Ends', '2026-05-10T17:00')
    fillField('Booking opens', '2026-05-01T09:00')
    fillField('Capacity', '30')

    fireEvent.click(screen.getByRole('button', { name: 'Create event' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Launch Party',
      description: 'A celebration',
      category: 'workshop',
      timezone: 'Europe/London',
      startsAt: '2026-05-10T08:00:00.000Z',
      endsAt: '2026-05-10T16:00:00.000Z',
      bookingOpensAt: '2026-05-01T08:00:00.000Z',
      capacity: 30,
      recurrence: undefined,
    })
  })

  it('pre-fills the form when editing an existing event', () => {
    renderWithProviders(<EventForm initialEvent={makeEvent({ title: 'Existing' })} onSubmit={vi.fn()} />)
    expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('Existing')
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeTruthy()
  })

  it('includes recurrence settings on submit when frequency is selected', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderWithProviders(<EventForm onSubmit={onSubmit} />)

    fillField('Title', 'Recurring Standup')
    fillField('Category', 'meetup')
    fillField('Timezone', 'UTC')
    fillField('Starts', '2026-06-01T09:00')
    fillField('Ends', '2026-06-01T09:30')
    fillField('Booking opens', '2026-05-01T09:00')
    fillField('Capacity', '10')
    fillField('Recurrence', 'weekly')

    fireEvent.click(screen.getByRole('button', { name: 'Create event' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    const draft = onSubmit.mock.calls[0][0]
    expect(draft.recurrence).toEqual({ frequency: 'weekly' })
  })

  it('shows occurrence preview when a frequency is selected', async () => {
    renderWithProviders(<EventForm onSubmit={vi.fn()} />)

    fillField('Starts', '2026-06-01T09:00')
    fillField('Ends', '2026-06-01T09:30')
    fillField('Timezone', 'UTC')
    fillField('Recurrence', 'weekly')

    expect(await screen.findByText('Upcoming occurrences:')).toBeTruthy()
  })

  it('pre-fills recurrence settings when editing a recurring event', () => {
    renderWithProviders(
      <EventForm
        initialEvent={makeEvent({
          title: 'Weekly Sync',
          recurrence: { frequency: 'weekly', endsAt: '2026-08-01T09:00:00.000Z' },
        })}
        onSubmit={vi.fn()}
      />,
    )
    expect((screen.getByLabelText('Recurrence') as HTMLSelectElement).value).toBe('weekly')
  })
})
