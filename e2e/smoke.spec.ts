import { expect, test } from '@playwright/test'

test('lists events and opens the create form', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Event Booking Admin' })).toBeVisible()
  await expect(page.getByText('React Performance Workshop')).toBeVisible()

  await page.getByRole('button', { name: 'New event' }).click()
  await expect(page.getByRole('heading', { name: 'Create event' })).toBeVisible()
})
