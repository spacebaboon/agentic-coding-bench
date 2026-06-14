# Repository guidance

This is a TypeScript React app (Vite) using pnpm. It is an Event Booking Admin:
list, create/edit, filter, and book events, with a fake in-memory API.

Commands:
- pnpm test
- pnpm typecheck
- pnpm lint
- pnpm build
- pnpm check

Layout:
- `src/domain` — types, date helpers (Day.js), booking rules, validation (Yup)
- `src/api` — fake API and fixtures
- `src/hooks` — data loading and filtering
- `src/components` — UI (EventForm uses Formik + Yup)
- `src/app` — App shell and view routing
- `src/test` — test helpers and fixtures

Rules:
- Prefer small, focused changes.
- Preserve existing UX unless the task says otherwise.
- Add tests for changed behaviour.
- Do not remove failing tests to make checks pass.
- Do not rewrite unrelated code.
- Use existing patterns before adding abstractions.
