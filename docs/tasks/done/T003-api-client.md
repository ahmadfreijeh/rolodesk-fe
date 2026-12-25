# T003: API client

- **Status:** Done
- **Date:** 2026-12-26

## What

One shared Axios client for calling the backend. It knows the backend's URL, sends the stored sign-in token, and turns every failure into one error shape. Once done, later tasks can call any endpoint without repeating this work.

## Why

The sign-in page (FE T004) and every screen after it call the backend. Backend T009 says the client stores the token and sends it as `Authorization: Bearer <token>`. The choices below were decided by Ahmad on 2026-12-25 and 2026-12-26.

## How

- Add `axios`. The client lives in `src/lib/`.
- **Direct calls:** the browser calls the backend itself, with no Next.js rewrite. The backend's CORS allows only its `FRONTEND_ORIGIN` (`http://localhost:3001` locally) and the `Content-Type` and `Authorization` request headers, so don't send any other custom header (backend `docs/engineering/architecture.md`, Request flow).
- **Dev port:** `npm run dev` uses port **3001**. The backend stays on 3000.
- **Backend URL:** `NEXT_PUBLIC_API_URL`, required, with no fallback. If it's missing, the app fails with an error that names it.
- Add a committed `.env.example` with `NEXT_PUBLIC_API_URL=http://localhost:3000`. `.gitignore` ignores `.env*`, so add an exception for this file.
- **Token:** kept in `localStorage`. One module saves, reads and clears it, and nothing else touches `localStorage` for it. The client adds the `Authorization` header when there is a token.
- **Errors:** every failed call gives the same typed error:
  - From the API file's `Error` schema: `code`, `message`, `requestId`, and `issues` (`path`, `message`), which is only on `ValidationError`.
  - When there's no response from the backend: the message "Can't reach the server. Try again." and no request ID.
  - Read the request ID from the error body. The backend's CORS doesn't expose the `X-Request-Id` header to the browser.
- Out of scope: the sign-in page (FE T004), and what happens on a 401 (FE T005).

## Depends on

- Backend TASK-008: Sign-in (Done)
- FE T001: Project scaffold

## Done when

- [x] `npm run dev` starts the app on port 3001.
- [x] `.env.example` is committed and lists `NEXT_PUBLIC_API_URL`. `.env.local` is still ignored by git.
- [x] Without `NEXT_PUBLIC_API_URL`, the app fails with an error that names it.
- [x] A call from the browser to the running backend's `GET /health` returns `{ "status": "ok" }` with no CORS error.
- [x] With a stored token, calls carry `Authorization: Bearer <token>`. Without one, the header isn't sent.
- [x] A backend error gives its code, message, request ID and any issues. A stopped backend gives "Can't reach the server. Try again."
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
