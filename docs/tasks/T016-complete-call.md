# T016: Complete a call

- **Status:** QA
- **Date:** 2026-12-26

## What

On the project's Calls tab, an RA can mark a booked call complete by entering its actual length, and then sees the billable time, the expert's fee in the expert's currency, and the credits.

## Why

Only RAs mark calls complete. The actual length, 1 to 480 minutes, sets the billable time, the expert fee and the client credits, and moves the expert to Completed. A completed call is final, and a closed project allows no completing ([PRD 04](../../../../Backend/node/rolodesk-backend/docs/prd/04-calls-billing.md)). The button's place, the result view, the early note and the empty field were decided by Ahmad on 2026-12-26.

## How

- **Endpoint:** `PATCH /projects/{id}/pipeline-entries/{entryId}/call/complete` (Backend TASK-024). Add it to `src/api/projects-api.ts`.
  - Body `{ actualMinutes }`, a whole number, 1 to 480.
  - Returns 200 with the completed `Call`. Errors: 400 `ValidationError`, 401, 403, 404 (`Project not found` / `Pipeline entry not found` / `Call not found` / `Expert not found`), 422 `RuleBroken` (project closed, already completed, or not Scheduled), 500.
- **Button:** "Complete call" on Scheduled rows in the Calls tab (FE T014), `ghost`, `h-control-sm`, in an actions column. Shown only to an RA on an Open project. Others see the table without that column. The server still checks.
- **Dialog,** title "Complete call with <expert name>":
  - The planned length as text, such as "Planned length: 45 min".
  - "This call hasn't started yet." when `startsAt` is in the future. The RA can still complete it.
  - **Actual length (minutes):** a number input, empty at first, required, a whole number from 1 to 480. Label above, error under it in `text-xs text-danger` with `border-danger` ([usage.md](../engineering/design-system/usage.md#forms)). Empty: "Enter the actual length". Otherwise: "Enter whole minutes, from 1 to 480" (decided by Ahmad on 2026-12-26).
  - Buttons: "Complete call" (`default`), disabled while saving, and "Cancel" (`outline`).
- **Errors:** an `actualMinutes` issue shows under the field. Any other error shows the server's message in the red alert inside the dialog, with the request ID ([usage.md](../engineering/design-system/usage.md#messages)).
- **Success:** the project reloads (FE T012's hook), and the same dialog shows the result: title "Call completed", then Actual length ("37 min"), Billable time ("45 min"), Expert fee ("225.00 EUR") and Credits ("0.75"), and a "Done" button that closes it. No toast.
  - The values come from the response. The frontend doesn't work out any amount.
  - The dialog must stay open after the reload, when the row is no longer Scheduled.
  - Same formatters as the calls list (FE T014), numbers in `tabular-nums`.
- Out of scope: correcting a completed call (not in v1), the paid and charged markers (not built in the backend).

## Depends on

- Backend TASK-024: Complete a call (QA)
- FE T005: Require sign-in
- FE T012: Project page
- FE T014: Calls list
- FE T015: Book a call

## Done when

- [x] As an RA on an Open project, only Scheduled calls show "Complete call". PMs and COs never see it, and nobody sees it on a Closed project.
- [x] The dialog shows the planned length and an empty actual length. For a call in the future, it also says "This call hasn't started yet."
- [x] An empty field, 0, 481 and 1.5 each show an error under the field and send nothing.
- [x] Completing with 37 minutes for a 300 EUR expert shows "37 min", "45 min", "225.00 EUR" and "0.75" in the dialog, which stays open until it's closed.
- [x] A JPY fee shows no decimals, and a KWD fee shows 3.
- [x] Afterwards the row shows Completed with the same amounts, the budget used is updated, and the expert is at Completed in the Pipeline tab.
- [x] A call that takes the project over its budget still completes, and the "Over budget" badge appears.
- [x] A blocked completion, such as a call already completed in another tab, shows the server's message in the red alert in the dialog, with the request ID.
- [x] No palette colours, `dark:` classes or `any`.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
