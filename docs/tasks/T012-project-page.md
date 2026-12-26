# T012: Project page

- **Status:** To do
- **Date:** 2026-12-26

## What

`/projects/[id]` loads the project and shows it, read-only. The client name is the page title. The Overview tab shows the brief, client, main contact, owner PM, status and restricted companies. The Budget tab shows credits used vs the budget. The Pipeline tab lists every expert on the project with their stage and compliance.

## Why

A project holds the client account and main contact, the brief, the restricted companies, the call budget in credits and its status, and is owned by a PM ([PRD 03](../../../../Backend/node/rolodesk-backend/docs/prd/03-experts-clients-projects.md), Projects). Credits used count completed and booked calls, and a project that goes over is shown as over budget ([PRD 04](../../../../Backend/node/rolodesk-backend/docs/prd/04-calls-billing.md), Call budget). Each project has a pipeline that shows where every expert stands ([PRD 02](../../../../Backend/node/rolodesk-backend/docs/prd/02-pipeline.md)). RAs, PMs and COs can view all of it ([PRD 01](../../../../Backend/node/rolodesk-backend/docs/prd/01-login-roles-access.md)). The title, the tab contents, the formats, the copy and merging these into one task were decided by Ahmad on 2026-12-26.

## How

- **Endpoint:** `GET /projects/{id}` (Backend TASK-019, TASK-021, TASK-026). Returns `ProjectDetails`: the `Project` fields (see FE T011) plus `pipeline`. Errors: 400 (id not a UUID), 401, 403, 404 `Project not found`, 500.
  - `PipelineEntry`: `id`, `expert` (`id`, `name`, `complianceStatus`), `stage`, `reason`, `movedAt`, `call`.
- Add the call to `src/api/projects-api.ts` (FE T011), and a hook in `src/hooks/api/` that loads the project and can reload it. FE T013 uses the reload.
- **Page title:** `account.name` (`text-xl font-semibold`), replacing "Project". The tabs from FE T006 stay below it. The Calls tab stays empty (calls come later).
- **Overview tab,** sections separated by borders and `gap-6` ([usage.md](../engineering/design-system/usage.md#layout)), labels in `text-muted-foreground`, values as plain text ([usage.md](../engineering/design-system/usage.md#forms)):
  - **Brief:** the full text.
  - **Client:** `account.name` and its type as "Consulting", "Fund" or "Corporate".
  - **Main contact:** name, email, phone.
  - **Owner:** `owner.name`.
  - **Status:** the project status badge from FE T011 (Open green, Closed gray, plus red "Over budget" when `overBudget`).
  - **Restricted companies:** comma-separated names, or "None".
- **Budget tab:**
  - **Used** (`creditsUsed`), **Budget** (`callBudgetCredits`) and **Left** (budget minus used, negative when over, e.g. "-0.25"), each followed by "credits", numbers in `tabular-nums`.
  - Numbers use the credits formatter from FE T011: up to 2 decimals, no trailing zeros.
  - A red "Over budget" badge ([status.md](../engineering/design-system/status.md#project-prd-03-prd-04)) when `overBudget` is true.
- **Pipeline tab:** shadcn Table (`h-row`, header on `bg-subtle`), rows in the order the API returns them (order added).
  - **Expert:** link to `/experts/[id]`, styled as a link.
  - **Stage:** badge from [status.md](../engineering/design-system/status.md#pipeline-stages-prd-02): Completed green, Rejected red, the rest gray. Add a shared stage badge component.
  - **Compliance:** green "Complete" or red "Not complete" from `complianceStatus`. No "Expiring soon": pipeline entries don't carry the flag (decided by Ahmad on 2026-12-26; it comes when the backend adds it).
  - **Reason:** the reason for Rejected and Withdrawn, "—" otherwise.
  - **Last moved:** `movedAt` like "26 Dec 2026, 13:00", in the signed-in user's `timeZone` (FE T005), `tabular-nums`, right-aligned.
  - **Empty:** "No experts on this project yet."
- **Loading:** "Loading…". **404 or 400:** "Project not found." with a link back to Projects. **Other errors** (including Admin's 403): the red alert with the message and request ID ([usage.md](../engineering/design-system/usage.md#messages)).
- Out of scope: the pipeline actions (FE T013), editing the project and the budget change log (no API), the history (not in the API yet: Backend TASK-021 and TASK-022 Decisions; left out by Ahmad on 2026-12-26), the Restricted badge (waits for a backend field, decided by Ahmad on 2026-12-26), calls.

## Depends on

- Backend TASK-019: Projects: list, details and update (QA)
- Backend TASK-021: Add an expert to a project and show the pipeline (QA)
- Backend TASK-026: Show credits used and over budget on projects (QA)
- FE T005: Require sign-in
- FE T006: Empty page routes
- FE T011: Projects list

## Done when

- [ ] `/projects/[id]` shows the client name as the page title, with the four tabs below.
- [ ] Overview shows the brief, client and type, main contact, owner, status badge and restricted companies, or "None" when there are none.
- [ ] A budget of 10 with 1.25 used shows Used "1.25", Budget "10" and Left "8.75".
- [ ] A budget of 1 with 1.25 used shows Left "-0.25" and the red "Over budget" badge, on Overview and Budget.
- [ ] The Pipeline tab lists every entry with the five columns, in the order added. Clicking an expert opens `/experts/[id]`.
- [ ] Completed shows a green stage badge, Rejected red, every other stage gray, always with the stage name.
- [ ] A rejected expert shows the reason. Last moved reads like "26 Dec 2026, 13:00" in the user's time zone.
- [ ] A project with no experts shows "No experts on this project yet."
- [ ] An unknown or invalid id shows "Project not found." with a link to Projects.
- [ ] As Admin, the page shows the 403 message in the red alert with the request ID.
- [ ] No palette colours, `dark:` classes or `any`.
- [ ] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
