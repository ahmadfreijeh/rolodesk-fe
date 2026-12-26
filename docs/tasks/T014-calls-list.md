# T014: Calls list

- **Status:** QA
- **Date:** 2026-12-26

## What

The project's Calls tab lists every call on the project in one table, with the budget used vs the total above it. Call times show in the signed-in user's own time zone.

## Why

RAs, PMs and COs can view calls and their amounts, every call time is shown in the local time of the user looking at it, and a project that goes over its budget is shown as over budget ([PRD 04](../../../../Backend/node/rolodesk-backend/docs/prd/04-calls-billing.md)). The columns, order, budget line, time zone display and copy were decided by Ahmad on 2026-12-26.

## How

- **Endpoint:** `GET /projects/{id}` (Backend TASK-023, TASK-026), already loaded by the project page (FE T012). No new request: there is no separate calls endpoint. The calls are the `pipeline` entries whose `call` isn't null.
  - `Call`: `id`, `status`, `startsAt` (UTC), `plannedMinutes`, `actualMinutes`, `billableMinutes`, `credits`, `fee` (`amount`, `currency`), `bookedBy`, `completedBy`, `completedAt`. `actualMinutes`, `billableMinutes`, `credits` and `fee` are null until the call is completed.
- Fill the empty Calls tab (FE T006, FE T012), for every role that can open the page.
- **Budget line** above the table:
  - "Budget used: 1.25 / 10 credits" from `creditsUsed` and `callBudgetCredits`, with the credits formatter from FE T011 and `tabular-nums`.
  - A red "Over budget" badge next to it when `overBudget` is true ([status.md](../engineering/design-system/status.md#project-prd-03-prd-04)).
  - Under it, in `text-xs text-muted-foreground`: "Used includes booked calls, at their planned length."
  - The Budget tab stays as it is.
- **Table:** shadcn Table (`h-row`, header on `bg-subtle`), sorted in the frontend by `startsAt`, newest first. "—" where there's no value yet.
  - **Expert:** link to `/experts/[id]`, styled as a link.
  - **Status:** badge from [status.md](../engineering/design-system/status.md#call-status-prd-04): Scheduled gray, Completed green, Void gray. `PendingOverride` isn't returned yet; if it is, it shows as a gray "Pending override" (PRD 04's name; anything not in the map is gray). Add a shared call status badge component.
  - **Starts:** like "5 Jan 2027, 16:00", with `formatDateTime`. The header names the zone once: "Starts (Asia/Beirut)".
  - **Planned**, **Actual**, **Billable:** like "45 min".
  - **Fee:** with `formatMoney`, like "225.00 EUR" or "1500 JPY", in the currency the API returns.
  - **Credits:** with the credits formatter, like "0.75". A Scheduled call shows "—": the API returns no credits for it, and the frontend doesn't work them out.
  - Starts, lengths, fee and credits are right-aligned with `tabular-nums` ([usage.md](../engineering/design-system/usage.md#text)).
- **Time zone:** the user's `timeZone` from their profile (FE T005), never the browser's. There is no settings screen for now: the backend seed gives each user their zone (decided by Ahmad on 2026-12-26).
- **Empty:** "No calls on this project yet." The budget line still shows.
- **Closed project:** "This project is closed." in `text-muted-foreground`, as on the Pipeline tab (FE T013). The list still shows.
- Loading and errors are the project page's own (FE T012).
- Out of scope: booking (FE T015), completing (FE T016), the budget override and the paid and charged markers (not built in the backend).

## Depends on

- Backend TASK-023: Book a call (QA)
- Backend TASK-026: Show credits used and over budget on projects (QA)
- FE T005: Require sign-in
- FE T011: Projects list
- FE T012: Project page

## Done when

- [x] `/projects/[id]?tab=calls` lists every call on the project in one table with the eight columns, newest start first. Experts without a call aren't listed.
- [x] With 1.25 of 10 credits used, the line above the table reads "Budget used: 1.25 / 10 credits", with the note about booked calls under it.
- [x] An over-budget project shows the red "Over budget" badge next to the line.
- [x] For a user whose zone is Asia/Beirut, a call at 2027-01-05T14:00:00Z shows "5 Jan 2027, 16:00" under "Starts (Asia/Beirut)", whatever the browser's zone is.
- [x] A completed call of 37 minutes at 300 EUR shows Actual "37 min", Billable "45 min", Fee "225.00 EUR" and Credits "0.75".
- [x] Scheduled and Void calls show "—" for Actual, Billable, Fee and Credits.
- [x] Completed shows a green badge. Scheduled and Void show gray ones.
- [x] A project with no calls shows "No calls on this project yet." A closed project shows "This project is closed." and still lists its calls.
- [x] No palette colours, `dark:` classes or `any`.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
