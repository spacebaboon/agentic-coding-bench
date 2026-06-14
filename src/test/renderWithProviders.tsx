import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import type { RenderOptions, RenderResult } from '@testing-library/react'

/**
 * Render helper for component tests. The app has no global providers today,
 * so this is a thin wrapper — but having a single entry point means new
 * providers (theme, query client, etc.) only need wiring in one place.
 */
export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'queries'>,
): RenderResult {
  return render(ui, options)
}
