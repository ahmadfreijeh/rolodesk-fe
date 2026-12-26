# T006: Empty page routes

- **Status:** Done
- **Date:** 2026-12-26

## What

Add empty pages for Experts, Clients, Projects and project details, so the routes exist before real screens are built. Project details has four tabs: Overview, Pipeline, Calls and Budget.

## Why

These are the main screens in [PRD 03](../../../../../Backend/node/rolodesk-backend/docs/prd/03-experts-clients-projects.md), with the pipeline from [PRD 02](../../../../../Backend/node/rolodesk-backend/docs/prd/02-pipeline.md) and calls and budget from [PRD 04](../../../../../Backend/node/rolodesk-backend/docs/prd/04-calls-billing.md). The routes and layout below were decided by Ahmad on 2026-12-26.

## How

- **Routes:**
  - `/experts`: page title "Experts"
  - `/clients`: page title "Clients"
  - `/projects`: page title "Projects"
  - `/projects/[id]`: page title "Project", with tabs below it
- **Project details tabs:** Overview, Pipeline, Calls, Budget.
  - The active tab is in the query: `?tab=overview`, `?tab=pipeline`, `?tab=calls`, `?tab=budget`.
  - Built with shadcn Tabs, synced to `?tab`: clicking a tab updates the URL, and loading or reloading the URL opens that tab.
  - No `tab`, or an unknown value, shows Overview and leaves the URL as it is.
  - Each tab shows only its name as a section heading. No placeholder text.
- Page titles use `text-xl font-semibold`, page padding `p-6` ([usage.md](../../engineering/design-system/usage.md#text)).
- Apply the shadcn changes in [usage.md](../../engineering/design-system/usage.md#changes-to-shadcn-components) when adding Tabs. Blue only for the active tab.
- All pages need sign-in (FE T005) and are open to any signed-in user. Role checks are out of scope.
- No API calls and no project data. The `[id]` is not checked.
- Out of scope: navigation (FE T007).

## Depends on

- FE T005: Require sign-in

## Done when

- [x] `/experts`, `/clients` and `/projects` each show their title.
- [x] `/projects/123` shows the title "Project" and the four tabs, with Overview active.
- [x] Clicking each tab shows its name and updates `?tab=` in the URL.
- [x] Reloading `/projects/123?tab=calls` opens Calls.
- [x] `/projects/123?tab=foo` shows Overview.
- [x] Signed out, each new page goes to `/login` and returns there after signing in.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
