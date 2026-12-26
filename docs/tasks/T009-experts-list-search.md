# T009: Experts list and search

- **Status:** QA
- **Date:** 2026-12-26

## What

The `/experts` page shows a paged table of experts, using the shared list table (FE T008), with filters for name, company and sector. Each row shows the expert's name, current role, sectors, country and compliance status, and the name opens the expert's page.

## Why

RAs, PMs and COs view experts, and search them by name, by current or past employer, and by sector, with partial matches in any case ([PRD 03](../../../../Backend/node/rolodesk-backend/docs/prd/03-experts-clients-projects.md), Experts and Search). The columns, live filters kept in the URL, and merging list and search into one task were decided by Ahmad on 2026-12-26.

## How

- **Endpoints:**
  - `GET /experts?name&company&sector&page&pageSize` (Backend TASK-016). Response `{ items: ExpertListItem[], page, pageSize, total }`, sorted by name A to Z. `name` and `company` are partial, any case. `sector` is a sector **slug**. Filters combine. An unknown slug returns an empty list. Errors: 400, 401, 403 (`Forbidden`, e.g. Admin), 500.
    - `ExpertListItem`: `id`, `name`, `country`, `sectors` (`{ id, name, slug }`), `currentRoles` (`Employment`: `company.name`, `jobTitle`, ...), `compliance` (`{ termsSignedAt, conflictCheckPassed, status }`).
  - `GET /sectors` (Backend TASK-013): `{ items: [{ id, name, slug }] }`, not paged, A to Z. Errors: 401, 403, 500.
- Put the expert API calls and types in `src/api/`, next to `auth-api.ts` (moved from `src/lib/` by Ahmad's decision on 2026-12-26).
- Page title "Experts" stays (FE T006).
- **Columns:**
  - **Name:** link to `/experts/[id]`, styled as a link ([usage.md](../engineering/design-system/usage.md#text)).
  - **Current role:** "Job title, Company". Several roles on separate lines. "—" when there are none.
  - **Sectors:** comma-separated text, e.g. "Automotive, Energy".
  - **Country.**
  - **Compliance:** badge from [status.md](../engineering/design-system/status.md): `complete` → green "Complete", `not_complete` → red "Not complete". Add the shared status badge component here. An amber "Expiring soon" badge shows next to "Complete" when compliance expires within the next 30 days ([PRD 05](../../../../Backend/node/rolodesk-backend/docs/prd/05-daily-job-logs.md)). The API has no flag for it yet, so the frontend works it out from `termsSignedAt` in `src/lib/compliance.ts` (decided by Ahmad on 2026-12-26).
- **Filters,** using the shared table's filters (FE T008), so the 300 ms debounce, URL sync and reset to page 1 come from there:
  - `name`: text, placeholder "Search by name".
  - `company`: text, placeholder "Company (current or past)".
  - `sector`: select of the sectors from `GET /sectors`, by slug, with "All sectors" as the empty choice. Uses the shadcn Select added in FE T008.
  - URL keys: `?name=&company=&sector=&page=`.
  - If `GET /sectors` fails, show its error in the red alert with the request ID, above the table.
- **Empty copy:** "No experts yet." **No match:** "No experts match these filters." with the table's "Clear filters" button.
- **Admin:** no role check in the UI. The 403 shows in the table's red alert like any other error.
- Out of scope: the details page (FE T010).

## Depends on

- Backend TASK-016: Expert list and search (QA)
- Backend TASK-013: Sectors and companies API (QA)
- FE T006: Empty page routes
- FE T008: Shared list table

## Done when

- [ ] `/experts` lists experts from `GET /experts`, 20 per page, with paging.
- [x] The five columns show as described, with "—" for no current role.
- [x] Compliance shows a green "Complete" or red "Not complete" badge, always with its word.
- [x] Clicking a name opens `/experts/[id]`.
- [ ] Typing "joh" in name finds "John Smith", 300 ms after typing stops.
- [ ] Typing "acme" in company finds an expert with a past role at Acme Motors.
- [ ] Picking a sector and a name returns only experts matching both.
- [ ] Reloading `/experts?name=joh&sector=automotive` keeps the filters and fills the fields.
- [ ] With no experts, the table shows "No experts yet." With no match, it shows "No experts match these filters.", and "Clear filters" clears all three filters.
- [ ] As Admin, the page shows the server's 403 message in the red alert with the request ID.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
