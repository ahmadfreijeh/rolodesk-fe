# T005: Require sign-in

- **Status:** Done
- **Date:** 2026-12-26

## What

Only signed-in users can open the app's pages. Anyone else is sent to `/login`, and returns to the page they wanted after signing in. Once done, the home page shows who is signed in.

## Why

Staff sign in and see only what their role allows, and a sign-in lasts 7 days ([PRD 01](../../../../../Backend/node/rolodesk-backend/docs/prd/01-login-roles-access.md#sign-in)). The server still checks every request. This task is about sending people to the right page. The behaviour below was decided by Ahmad on 2026-12-26.

## How

- **Endpoint:** `GET /auth/me`, called through the API client (FE T003).
  - 200: `{ user: { id, email, name, role, timeZone } }`
  - Errors: 401 `Unauthorized`, 500 `InternalError`
- The check runs in the browser, because the token is in `localStorage`, which Next.js server code can't read.
- **Every page except `/login`:**
  - No token: go to `/login`.
  - Token: call `GET /auth/me` when the app loads. The page stays blank until it answers.
  - 200: show the page, and make the user available to it.
  - 401: clear the token and go to `/login`, with no extra message.
  - Any other failure: keep the token and show a red alert with the message, the request ID if there is one, and a "Try again" button that repeats the check. Style as in [usage.md](../../engineering/design-system/usage.md#messages).
- **Later requests:** a 401 from any endpoint except `POST /auth/login` does the same: clear the token and go to `/login`.
- **Return to the page:** when sent to `/login`, the URL carries the page's path and query as `next`, for example `/login?next=/projects`. After signing in, the user goes there, or to `/` when there's no `next`. Accept only paths inside the app. Anything else, such as `https://…` or `//…`, goes to `/`.
- **Already signed in:** opening `/login` with a stored token runs the same check. 200 goes to `/`. 401 clears the token and shows the form. Any other failure shows the same alert with "Try again".
- **Home page:** replace the design system check page at `/` with a plain page showing the user's name (page title) and role, until real screens exist.
- Out of scope: sign-out (Backend TASK-010 is still To do), the sidebar, and showing or hiding things by role.

## Depends on

- Backend TASK-009: Auth step and current user (Done)
- FE T003: API client
- FE T004: Sign-in page

## Done when

- [x] Opening `/` without a token goes to `/login`. After signing in, the home page shows the user's name and role.
- [x] The design system check page is gone.
- [x] Opening a page with a query while signed out returns to that page and query after signing in.
- [x] `/login?next=https://example.com` and `/login?next=//example.com` both land on `/` after signing in.
- [x] With a made-up token stored, opening `/` clears it and goes to `/login`.
- [x] A 401 from a later request clears the token and goes to `/login`. A wrong password on the sign-in form doesn't.
- [x] With the backend stopped, a signed-in user sees the red alert and "Try again", and is still signed in once the backend is back.
- [x] Opening `/login` while signed in goes to `/`.
- [x] No page content shows before the check finishes.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
