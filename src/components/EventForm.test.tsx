import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '../test/renderWithProviders'
import { EventForm } from './EventForm'
import { makeEvent } from '../test/fixtures'

function fillField(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function fillValidEvent() {
  fillField('Title', 'Launch Party')
  fillField('Description', 'A celebration')
  fillField('Category', 'workshop')
  fillField('Timezone', 'Europe/London')
  fillField('Starts', '2026-05-10T09:00')
  fillField('Ends', '2026-05-10T17:00')
  fillField('Booking opens', '2026-05-01T09:00')
  fillField('Capacity', '30')
}

describe('EventForm', () => {
  it('renders the create form with empty fields', () => {
    renderWithProviders(<EventForm onSubmit={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Create event' })).toBeTruthy()
    expect(screen.getByLabelText('Title')).toHaveValue('')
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

    fillValidEvent()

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

  it('submits weekly recurrence settings', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderWithProviders(<EventForm onSubmit={onSubmit} />)

    fillValidEvent()
    fireEvent.click(screen.getByLabelText('Repeat weekly'))
    fillField('Repeat every', '2')
    fillField('Occurrences', '6')

    fireEvent.click(screen.getByRole('button', { name: 'Create event' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      recurrence: { frequency: 'weekly', intervalWeeks: 2, count: 6 },
    })
  })

  it('shows weekly recurrence preview dates', async () => {
    renderWithProviders(<EventForm onSubmit={vi.fn()} />)

    fillValidEvent()
    fireEvent.click(screen.getByLabelText('Repeat weekly'))

    expect(await screen.findByText('Weekly, 4 occurrences')).toBeTruthy()
    expect(await screen.findByText('Sun, May 10, 2026 · 09:00')).toBeTruthy()
    expect(await screen.findByText('Sun, May 17, 2026 · 09:00')).toBeTruthy()
  })

  it('pre-fills the form when editing an existing event', () => {
    renderWithProviders(
      <EventForm
        initialEvent={makeEvent({
          title: 'Existing',
          recurrence: { frequency: 'weekly', intervalWeeks: 2, count: 5 },
        })}
        onSubmit={vi.fn()}
      />,
    )
    expect(screen.getByLabelText('Title')).toHaveValue('Existing')
    expect(screen.getByLabelText('Repeat weekly')).toBeChecked()
    expect(screen.getByLabelText('Repeat every')).toHaveValue(2)
    expect(screen.getByLabelText('Occurrences')).toHaveValue(5)
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeTruthy()
  })

  it('validates date ordering rules', async () => {
    const onSubmit = vi.fn()
    renderWithProviders(<EventForm onSubmit={onSubmit} />)

    fillValidEvent()
    fillField('Ends', '2026-05-10T08:00')
    fillField('Booking opens', '2026-05-10T10:00')

    fireEvent.click(screen.getByRole('button', { name: 'Create event' }))

    expect(await screen.findByText('End must be after the start')).toBeTruthy()
    expect(await screen.findByText('Booking must open before the event starts')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('validates capacity constraints', async () => {
    const onSubmit = vi.fn()
    renderWithProviders(<EventForm onSubmit={onSubmit} />)

    fillValidEvent()
    fillField('Capacity', '0')

    fireEvent.click(screen.getByRole('button', { name: 'Create event' }))

    expect(await screen.findByText('Capacity must be at least 1')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('prevents reducing edited capacity below booked attendees', async () => {
    const onSubmit = vi.fn()
    renderWithProviders(
      <EventForm initialEvent={makeEvent({ capacity: 20, booked: 12 })} onSubmit={onSubmit} />,
    )

    fillField('Capacity', '11')
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Capacity cannot be below booked attendees')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('shows a form-level error when saving fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Save failed'))
    renderWithProviders(<EventForm onSubmit={onSubmit} />)

    fillValidEvent()
    fireEvent.click(screen.getByRole('button', { name: 'Create event' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Save failed')
    expect(screen.getByRole('button', { name: 'Create event' })).toBeEnabled()
  })
})
