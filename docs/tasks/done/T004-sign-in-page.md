# T004: Sign-in page

- **Status:** Done
- **Date:** 2026-12-26

## What

A page at `/login` where staff sign in with their email and password. Once done, a user with an account can sign in, their token is stored, and they land on `/`.

## Why

Staff sign in with email and password ([PRD 01, Sign-in](../../../../../Backend/node/rolodesk-backend/docs/prd/01-login-roles-access.md#sign-in)). The look, wording and form library were decided by Ahmad on 2026-12-26.

## How

- **Endpoint:** `POST /auth/login`, called through the API client (FE T003).
  - Body: `{ email, password }`
  - 200: `{ token, user: { id, email, name, role, timeZone } }`
  - Errors: 400 `ValidationError` with `issues`, 401 `Unauthorized`, 500 `InternalError`
- **Layout:** a card centred on the page: `rounded-lg`, a border, no shadow, `p-4`, fields `gap-4` apart.
  - Title "Sign in to Rolodesk", `text-xl font-semibold`
  - Email, then Password (hidden text), each with its label above
  - One full-width primary button, "Sign in", `h-control-lg`
- **Components:** add the shadcn Card, Input and Label, with the changes in [usage.md](../../engineering/design-system/usage.md#changes-to-shadcn-components).
- **Form:** React Hook Form with Zod. Add `react-hook-form`, `zod` and `@hookform/resolvers`. Turn off the browser's own validation messages, so only ours show.
- **Field errors**, under the field, styled as in [usage.md](../../engineering/design-system/usage.md#forms):
  - Empty or badly formed email: "Enter a valid email"
  - Empty password: "Enter your password"
  - A 400 from the server: each issue's message under its field
- **Form errors**, in a red alert in the card, styled as in [usage.md](../../engineering/design-system/usage.md#messages):
  - 401: the server's message, "Invalid email or password"
  - 500: the server's message, with the request ID under it
  - No response: "Can't reach the server. Try again."
- **While sending:** the button is disabled and says "Signing in…".
- **On success:** store the token with the module from FE T003 and go to `/`.
- No "forgot password" and no sign-up link (PRD 01).
- Out of scope: protecting other pages, returning to the page the user came from, and sending signed-in visitors away from `/login` (all FE T005).

## Depends on

- Backend TASK-008: Sign-in (Done)
- FE T002: Design system setup
- FE T003: API client

## Done when

- [x] `/login` shows the centred card with the title, two labelled fields and the button.
- [x] Signing in with a seeded account stores the token and lands on `/`.
- [x] A wrong password and an unknown email both show "Invalid email or password" in a red alert.
- [x] A badly formed email and an empty password each show their message under the field, and no request is sent.
- [x] While the request runs, the button is disabled and says "Signing in…".
- [x] With the backend stopped, the red alert says "Can't reach the server. Try again."
- [x] A 500 shows the server's message with the request ID under it.
- [x] The Input uses `h-control`. The Card is `rounded-lg` with no shadow.
- [x] No palette colour classes and no `dark:` classes in `src/`.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
