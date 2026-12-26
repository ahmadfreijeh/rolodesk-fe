# T011: Projects list

- **Status:** QA
- **Date:** 2026-12-26

## What

The `/projects` page shows a paged table of projects, using the shared list table (FE T008), with a status filter. Each row shows the brief, client, owner PM, status and credits used vs budget, and the brief opens the project's page.

## Why

RAs, PMs and COs can view all projects ([PRD 03](../../../../Backend/node/rolodesk-backend/docs/prd/03-experts-clients-projects.md), Projects; [PRD 01](../../../../Backend/node/rolodesk-backend/docs/prd/01-login-roles-access.md)). A project is shown as over budget when a call runs long ([PRD 04](../../../../Backend/node/rolodesk-backend/docs/prd/04-calls-billing.md), Calls that run long). The columns, credits format and brief display were decided by Ahmad on 2026-12-26.

## How

- **Endpoint:** `GET /projects?status&page&pageSize` (Backend TASK-019, TASK-026). Response `{ items: Project[], page, pageSize, total }`, newest first. `status` is `Open` or `Closed`. Errors: 400, 401, 403 (Admin), 500.
  - `Project`: `id`, `account` (`id`, `name`, `type`), `mainContact`, `owner` (`id`, `name`), `brief`, `callBudgetCredits`, `creditsUsed`, `overBudget`, `status`, `restrictedCompanies`, `createdAt`, `updatedAt`.
- Put the project API calls and types in `src/api/projects-api.ts`. The other project tasks add to it.
- Page title "Projects" stays (FE T006).
- **Columns:**
  - **Brief:** link to `/projects/[id]`, styled as a link ([usage.md](../engineering/design-system/usage.md#text)). Over 50 characters it's cut, with "…" after it (decided by Ahmad on 2026-12-26). The full brief is in a `title` tooltip.
  - **Client:** `account.name`.
  - **Owner:** `owner.name`.
  - **Status:** badge from [status.md](../engineering/design-system/status.md#project-prd-03-prd-04): Open green, Closed gray. A red "Over budget" badge next to it when `overBudget` is true. Add a shared project status badge component here; FE T012 reuses it.
  - **Credits:** "1.25 / 10 credits", right-aligned, `tabular-nums`. Up to 2 decimals with no trailing zeros (12.5, not 12.50). Add the credits formatter to `src/lib/format.ts`; FE T012 reuses it.
- **Filter:** `status` select with "All statuses", "Open", "Closed", using the shared table's select filter (FE T008). URL keys: `?status=&page=`.
- **Empty copy:** "No projects yet." **No match:** "No projects match these filters." with the table's "Clear filters" button.
- **CO:** can't see projects (decided by Ahmad on 2026-12-26; PRD 01 is to be updated). The sidebar hides the Projects link, and `/projects` and `/projects/[id]` show "Not allowed" in the red alert without calling the API. This replaces what FE T007 and FE T011 to T016 say about COs viewing projects.
- **Admin:** no role check in the UI. The 403 shows in the table's red alert like any other error.
- Out of scope: the project page (FE T012, FE T013), creating or editing projects (no API).

## Depends on

- Backend TASK-019: Projects: list, details and update (QA)
- Backend TASK-026: Show credits used and over budget on projects (QA)
- FE T006: Empty page routes
- FE T008: Shared list table

## Done when

- [ ] `/projects` lists projects from `GET /projects`, 20 per page, newest first, with paging.
- [x] The five columns show as described. A brief over 50 characters is cut with "…", with the full text on hover.
- [x] Clicking a brief opens `/projects/[id]`.
- [x] An Open project shows a green "Open" badge, a Closed one a gray "Closed" badge, and an over-budget project also shows a red "Over budget" badge.
- [x] Credits read like "1.25 / 10 credits" and "0 / 12.5 credits".
- [ ] Picking "Closed" lists only closed projects, and reloading `/projects?status=Closed` keeps the filter.
- [ ] With no projects, the table shows "No projects yet." With no match, it shows "No projects match these filters." and "Clear filters".
- [ ] As Admin, the page shows the server's 403 message in the red alert with the request ID.
- [x] As a CO, the sidebar has no Projects link, and opening `/projects` or `/projects/[id]` shows "Not allowed".
- [x] No palette colours, `dark:` classes or `any`.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
