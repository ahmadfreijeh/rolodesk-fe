# T015: Book a call

- **Status:** QA
- **Date:** 2026-12-26

## What

On the project's Pipeline tab, an RA can book a call for a Selected expert with a date, a start time and a planned length. When the server blocks the booking, its reason shows. An RA who rejects or withdraws an expert with a booked call is told that the call becomes Void.

## Why

Only RAs book calls, only for a Selected expert on an Open project, one per expert per project. The start must be in the future and the planned length is 1 to 480 minutes. A booking over the budget is blocked, and booking moves the expert to Scheduled. Calls can't be cancelled: rejecting or withdrawing the expert makes a booked call Void ([PRD 04](../../../../Backend/node/rolodesk-backend/docs/prd/04-calls-billing.md)). A blocked action shows a plain message saying why ([PRD 02](../../../../Backend/node/rolodesk-backend/docs/prd/02-pipeline.md)). The button's place, the fields, the clock change rule, the Void warning and the copy were decided by Ahmad on 2026-12-26.

## How

- **Endpoint:** `POST /projects/{id}/pipeline-entries/{entryId}/call` (Backend TASK-023). Add it to `src/api/projects-api.ts`.
  - Body `{ startsAt, plannedMinutes }`. `startsAt` is UTC ISO 8601 ending in `Z` (an offset such as `+02:00` is a 400). `plannedMinutes` is a whole number, 1 to 480.
  - Returns 201 with the `Call`. Errors: 400 `ValidationError`, 401, 403, 404 (`Project not found` / `Pipeline entry not found`), 409 `Conflict` (already has a call on this project), 422 `RuleBroken` (project closed, expert not Selected, or over the budget), 500.
- **Button:** "Book call" on Selected rows in the Pipeline tab, `ghost`, `h-control-sm`, before "Reject" and "Withdraw". Shown only to an RA on an Open project, like the other row actions (FE T013).
- **Dialog,** title "Book call with <expert name>":
  - **Date:** Input `type="date"`. **Start time:** Input `type="time"`, with the user's zone name under it as help text, such as "Asia/Beirut". **Planned length (minutes):** a number input. All start empty and are required.
  - Labels above, errors under the field in `text-xs text-danger` with `border-danger` ([usage.md](../engineering/design-system/usage.md#forms)).
  - Checked before sending: every field is filled in, the start is in the future, and the length is a whole number from 1 to 480.
  - Buttons: "Book call" (`default`), disabled while saving, and "Cancel" (`outline`).
- **Time zone:** the date and time are read in the user's profile `timeZone` (FE T005), not the browser's, and turned into UTC. Put the conversion in `src/lib/`.
  - A time skipped by a clock change shows "This time doesn't exist on that day (clocks change)." under the start time, and nothing is sent.
  - A time that happens twice uses the first one.
- **Errors:** `ValidationError` issues show under their field: `startsAt` under the start time, `plannedMinutes` under the length. Any other error, including a blocked booking (409, 422), shows the server's message as it is in the red alert inside the dialog, with the request ID ([usage.md](../engineering/design-system/usage.md#messages)). The dialog stays open with its values. The frontend doesn't check the budget itself.
- **Success:** the project reloads (FE T012's hook), the dialog closes, the toast says "Call booked.", and the RA stays on the Pipeline tab.
- **Void warning:** when the entry's call is Scheduled, the "Reject" and "Withdraw" dialog (FE T013) also says "The booked call will become Void. This can't be undone." The voiding itself is done by the server (Backend TASK-025).
- Out of scope: rescheduling and cancelling (not in v1), the budget override (not built in the backend).

## Depends on

- Backend TASK-023: Book a call (QA)
- Backend TASK-025: Void a booked call when the expert leaves the project (QA)
- FE T005: Require sign-in
- FE T012: Project page
- FE T013: Pipeline actions
- FE T014: Calls list

## Done when

- [x] As an RA on an Open project, only Selected rows show "Book call". PMs and COs never see it, and nobody sees it on a Closed project.
- [x] Booking 5 Jan 2027, 16:00 for 45 minutes as a user in Asia/Beirut sends `2027-01-05T14:00:00Z` and 45, whatever the browser's zone is.
- [x] After booking, the dialog closes, the toast says "Call booked.", the row shows Scheduled, and the call is in the Calls tab with the budget used updated.
- [x] An empty field, a start in the past, and lengths of 0, 481 or 1.5 each show an error under their field and send nothing.
- [x] A booking over the budget shows the server's message, such as "This call would take the project over its call budget: 10.5 of 10 credits", in the red alert in the dialog, with the request ID. The values stay filled in.
- [x] For a user in Europe/Paris, 28 Mar 2027 at 02:30 shows the clock change error, and 31 Oct 2027 at 02:30 sends `2027-10-31T00:30:00Z`.
- [x] Rejecting or withdrawing an expert with a Scheduled call shows the Void warning, and the call then shows as Void in the Calls tab. Without a Scheduled call, there's no warning.
- [x] No palette colours, `dark:` classes or `any`.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
