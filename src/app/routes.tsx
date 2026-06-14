/**
 * The app is a single page with a few views. We model navigation as a small
 * tagged union rather than pulling in a router, since there are only three
 * states and no URLs to own.
 */
export type View =
  | { name: 'list' }
  | { name: 'create' }
  | { name: 'edit'; eventId: string }

export const LIST_VIEW: View = { name: 'list' }
export const CREATE_VIEW: View = { name: 'create' }

export function editView(eventId: string): View {
  return { name: 'edit', eventId }
}
