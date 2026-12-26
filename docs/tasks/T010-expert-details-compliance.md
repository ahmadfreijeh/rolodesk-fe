# T010: Expert details and record compliance

- **Status:** QA
- **Date:** 2026-12-26

## What

A page at `/experts/[id]` that shows one expert's profile, sectors, employment history and compliance. A CO can record the terms signed date and the conflict check result from this page, in a dialog.

## Why

RAs, PMs and COs view experts, and everyone who can see an expert sees the compliance status. Only a CO records compliance, and the terms date can't be in the future ([PRD 03](../../../../Backend/node/rolodesk-backend/docs/prd/03-experts-clients-projects.md), Experts and Compliance). Recording it is the approval ([PRD 01](../../../../Backend/node/rolodesk-backend/docs/prd/01-login-roles-access.md)). The sections, the CO-only dialog, and merging the two into one task were decided by Ahmad on 2026-12-26.

## How

- **Endpoints:**
  - `GET /experts/{id}` (Backend TASK-014, TASK-015). Returns `Expert`: `name`, `email`, `phone`, `country`, `bio`, `hourlyRate`, `currency`, `sectors`, `employments` (newest start first, each with `company`, `jobTitle`, `startDate`, `endDate`, `current`), `compliance` (`termsSignedAt`, `conflictCheckPassed`, `status`). Errors: 400 (id not a UUID), 401, 403, 404, 500.
  - `PUT /experts/{id}/compliance` (Backend TASK-015). Body `{ termsSignedAt: "YYYY-MM-DD", conflictCheckPassed: boolean }`, both required. Returns 200 with the full `Expert`. Errors: 400 `ValidationError` (date missing, invalid or in the future; check missing), 401, 403, 404, 500.
- **Page** (new route `/experts/[id]`; the sidebar's "Experts" link stays active, by the section rule in FE T007):
  - **Title:** the expert's name (`text-xl font-semibold`).
  - **Sections,** in this order, separated by borders and `gap-6` ([usage.md](../engineering/design-system/usage.md#layout)):
    - **Profile:** email, phone, country, bio, hourly rate. Labels in `text-muted-foreground`.
    - **Sectors:** comma-separated text.
    - **Employment history:** a shadcn Table (`h-row`, header on `bg-subtle`) with Company, Job title, Start, End. End shows "Current" when there's no end date.
    - **Compliance:** the status badge (green "Complete" or red "Not complete", as in FE T009), the terms signed date, and the conflict check as "Passed" or "Not passed". Each shows "Not recorded" when null. An amber "Expiring soon" badge shows next to "Complete" when compliance expires within the next 30 days ([PRD 05](../../../../Backend/node/rolodesk-backend/docs/prd/05-daily-job-logs.md)). The API has no flag for it yet, so the frontend works it out from `termsSignedAt` in `src/lib/compliance.ts` (decided by Ahmad on 2026-12-26).
  - **Money:** `hourlyRate` with the currency's decimals from `Intl.NumberFormat`, code after the number, `tabular-nums`: "300.00 EUR", "1500 JPY", "12.345 KWD".
  - **Dates:** like "15 Jan 2026", formatted from the plain API date with no time zone shift.
  - **Loading:** "Loading…". **404 or 400:** "Expert not found." with a link back to Experts. **Other errors** (including Admin's 403): the red alert with the message and request ID.
- **Record compliance:**
  - **Button:** "Record compliance" (`outline`) in the Compliance section. Shown only when the signed-in user's role is CO (from FE T005). The server still checks the role.
  - **Dialog** (add shadcn Dialog, Radio Group and Sonner, and apply the [usage.md](../engineering/design-system/usage.md#changes-to-shadcn-components) changes):
    - **Terms signed on:** Input `type="date"`, with `max` set to today in UTC. Required.
    - **Conflict check:** radio group "Passed" / "Not passed". Required.
    - Both are filled in with the current values when recorded, and empty when not.
    - Labels above the fields, errors under them in `text-xs text-danger`, with `border-danger` on the field ([usage.md](../engineering/design-system/usage.md#forms)).
    - Buttons: "Save" (`default`) and "Cancel" (`outline`). Save is disabled while saving.
  - **Errors:** `ValidationError` issues show under their field. Any other error shows in the red alert inside the dialog, with the request ID.
  - **Success:** the dialog closes, the page shows the compliance from the returned expert, and a neutral toast says "Compliance recorded."
- Out of scope: editing the profile or employment history.

## Depends on

- Backend TASK-014: Expert profile and employment history (QA)
- Backend TASK-015: Record compliance (QA)
- FE T005: Require sign-in
- FE T009: Experts list and search

## Done when

- [ ] `/experts/[id]` shows the name as the title and the four sections in order.
- [x] A rate of 300 EUR shows "300.00 EUR", and 1500 JPY shows "1500 JPY".
- [x] A role with no end date shows "Current", and dates read like "15 Jan 2026".
- [ ] An expert with nothing recorded shows the red "Not complete" badge and "Not recorded" for both fields.
- [ ] An unknown or invalid id shows "Expert not found." with a link to Experts.
- [ ] As Admin, the page shows the 403 message in the red alert with the request ID.
- [ ] Signed in as a CO, the page shows "Record compliance". As an RA, PM or Admin, it doesn't.
- [ ] The dialog opens filled in with the current values, or empty when nothing is recorded. The date input won't take a day after today (UTC), and both fields are required.
- [ ] Saving today's date with "Passed" closes the dialog and shows the green "Complete" badge and the toast "Compliance recorded." Saving "Not passed" shows the red "Not complete" badge.
- [ ] A server `ValidationError` shows under its field. Other errors show the red alert with the request ID.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
