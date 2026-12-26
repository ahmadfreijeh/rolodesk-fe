# T013: Pipeline actions

- **Status:** To do
- **Date:** 2026-12-26

## What

On the project's Pipeline tab, an RA can add an expert to the project by searching by name, move an expert forward one stage up to Selected, and reject or withdraw an expert with a reason. When the server blocks an action, its reason shows.

## Why

An RA adds experts to a project, once each, and moves them forward one stage at a time up to Selected; Scheduled and Completed are set by calls. From any stage an RA can move an expert to Rejected or Withdrawn with a required reason, and both are final. An expert who currently works at a restricted company can't be added or proposed, proposing needs complete compliance, and a blocked move shows a plain message saying why ([PRD 02](../../../../Backend/node/rolodesk-backend/docs/prd/02-pipeline.md)). Only RAs move experts ([PRD 01](../../../../Backend/node/rolodesk-backend/docs/prd/01-login-roles-access.md)), and a closed project allows no pipeline moves ([PRD 03](../../../../Backend/node/rolodesk-backend/docs/prd/03-experts-clients-projects.md), Closed projects). The dialogs, buttons, copy, who sees the actions and merging these into one task were decided by Ahmad on 2026-12-26.

## How

- **Endpoints:**
  - `GET /experts?name&page=1&pageSize=20` (Backend TASK-016), as in FE T009. `ExpertListItem`: `id`, `name`, `currentRoles`, `compliance`, ...
  - `POST /projects/{id}/pipeline-entries` (Backend TASK-021). Body `{ expertId }`. Returns 201 with the new `PipelineEntry`. Errors: 400, 401, 403, 404 (`Project not found` / `Expert not found`), 409 `Conflict` (already on the project), 422 `RuleBroken` (project closed, or the expert works at a restricted company), 500.
  - `PATCH /projects/{id}/pipeline-entries/{entryId}/stage` (Backend TASK-022). Body `{ stage }` for forward moves, `{ stage: "Rejected" | "Withdrawn", reason }` with a non-empty reason otherwise. Returns 200 with the moved `PipelineEntry`. Errors: 400 `ValidationError`, 401, 403, 404 (`Project not found` / `Pipeline entry not found`), 422 `RuleBroken` (project closed, final stage, skipped or backward move, stage set by calls, compliance not complete, restricted company), 500.
- Add the calls to `src/api/projects-api.ts`.
- **Who sees the actions:** only an RA (FE T005), and only on an Open project. PMs and COs see the table without actions. On a Closed project nobody sees actions, and the tab shows "This project is closed." in `text-muted-foreground`. The server still checks.
- **After every successful action:** the project reloads (FE T012's hook), and a neutral toast shows.
- **Add expert:**
  - "Add expert" (`default`) above the pipeline table opens a dialog (shadcn Dialog, from FE T010).
  - A name Input, label "Name". Searches 300 ms after typing stops, cancelling the older request. Shows the first 20 results.
  - Before typing: "Type a name to search." No match: "No experts match this name."
  - Each result: name, current role ("Job title, Company", as in FE T009, "—" when none), the compliance badge from FE T009, and an "Add" button (`ghost`, `h-control-sm`), disabled while its request runs.
  - An expert already in the pipeline shows "On project" in `text-muted-foreground` instead of "Add".
  - Search and add errors (409, 422 and others) show the server's message in the red alert inside the dialog, with the request ID.
  - Success: the dialog stays open, the result changes to "On project", toast "Expert added."
- **Move forward:**
  - A row button, `ghost`, `h-control-sm`: Sourced → "Move to Screened", Screened → "Move to Proposed", Proposed → "Move to Selected". None on other stages.
  - No confirm. Disabled while its request runs.
  - Success: toast "Moved to <stage>.", e.g. "Moved to Screened."
  - Blocked or failed: the server's message in the red alert above the pipeline table, with the request ID ([usage.md](../engineering/design-system/usage.md#messages)). The FE doesn't check compliance or restricted companies itself. The alert clears on the next move.
- **Reject or withdraw:**
  - "Reject" and "Withdraw" row buttons, `ghost`, `h-control-sm` (not `destructive`: that's for delete only, [usage.md](../engineering/design-system/usage.md#buttons)), on every row not already Rejected or Withdrawn.
  - One dialog for both. Title "Reject <expert name>" or "Withdraw <expert name>". **Reason:** shadcn Textarea (add it and apply the [usage.md](../engineering/design-system/usage.md#changes-to-shadcn-components) changes), required, label above, error under it in `text-xs text-danger` with `border-danger` ([usage.md](../engineering/design-system/usage.md#forms)).
  - Buttons: "Reject" or "Withdraw" (`default`), disabled while saving, and "Cancel" (`outline`).
  - A `ValidationError` issue shows under the field. Any other error shows in the red alert inside the dialog, with the request ID.
  - Success: the dialog closes, toast "Expert rejected." or "Expert withdrawn."
- Out of scope: the Restricted badge in search results (waits for a backend field, decided by Ahmad on 2026-12-26), company and sector filters in the search, reopening Rejected or Withdrawn (not in v1), Scheduled and Completed (calls, later).

## Depends on

- Backend TASK-016: Expert list and search (QA)
- Backend TASK-021: Add an expert to a project and show the pipeline (QA)
- Backend TASK-022: Move an expert through the pipeline (QA)
- FE T009: Experts list and search
- FE T010: Expert details and record compliance
- FE T012: Project page

## Done when

- [ ] As an RA on an Open project, the Pipeline tab shows "Add expert" and the row actions. As a PM or CO, none show. On a Closed project nobody sees them, and the tab shows "This project is closed."
- [ ] In the add dialog, typing "joh" lists matching experts 300 ms after typing stops, with name, current role and compliance badge. It shows "Type a name to search." before typing and "No experts match this name." with no match.
- [ ] Experts already on the project show "On project". Adding one shows the toast "Expert added.", the row appears at Sourced, and the dialog stays open.
- [ ] Adding an expert who works at a restricted company shows the server's message in the red alert in the dialog, with the request ID.
- [ ] Sourced, Screened and Proposed rows show "Move to Screened", "Move to Proposed" and "Move to Selected". Other stages show no move button.
- [ ] Clicking "Move to Screened" moves the row and shows the toast "Moved to Screened."
- [ ] Proposing an expert whose compliance isn't complete, or who now works at a restricted company, shows the server's message in the red alert above the table, with the request ID, and the row doesn't move.
- [ ] Every row not Rejected or Withdrawn shows "Reject" and "Withdraw". Saving with an empty reason shows an error under the field and sends nothing.
- [ ] Rejecting with "Not a fit" closes the dialog, shows the red "Rejected" badge and the reason in the row, and the toast "Expert rejected." Withdrawing shows the gray "Withdrawn" badge and the toast "Expert withdrawn."
- [ ] No palette colours, `dark:` classes or `any`.
- [ ] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
