# T008: Shared list table

- **Status:** QA
- **Date:** 2026-12-26

## What

One reusable table component for every paged list in the app. You give it a fetch function, column definitions and optional filters. It loads the data, shows the rows, pages through them, and keeps the page and filters in the URL. Experts (FE T009: Experts list and search) is the first list to use it, and clients and projects will reuse it later.

## Why

Every list endpoint is paged the same way, `{ items, page, pageSize, total }` (backend [architecture.md](../../../../Backend/node/rolodesk-backend/docs/engineering/architecture.md), Lists), and the CRM is mostly tables. A single shared table, with debounced search, was decided by Ahmad on 2026-12-26.

## How

- Built on **shadcn Table** only. No table or data-fetching library. Add shadcn Table and apply the [usage.md](../engineering/design-system/usage.md#changes-to-shadcn-components) changes: rows `h-row`, header row on `bg-subtle`.
- Lives in `src/components/`. Typed with generics, no `any`.
- **Props (the basics):**
  - `fetchPage(query)`: returns `{ items, page, pageSize, total }`. Called through the API client (FE T003).
  - `columns`: each with a header, a cell render function and an alignment (left or right).
  - `filters` (optional): each with a URL key and a kind: `text` (Input with a placeholder) or `select` (options plus an "all" label). The table renders them in a toolbar above the rows. Select filters use **shadcn Select**, added in this task with the `h-control` height change (decided by Ahmad on 2026-12-26).
  - Empty copy: one message for "no rows" and one for "no rows match these filters".
- **Fetching:** plain Axios through the fetch function. When the query changes, the previous request is cancelled. While the next page loads, the old rows stay on screen.
- **Debounce:** text filters wait **300 ms** after typing stops before fetching. Select filters fetch straight away.
- **URL:** page and filters live in the query string (for example `?name=joh&page=2`), so reload and back/forward keep them. Changing a filter goes back to page 1. Empty filters and page 1 are left out of the URL.
- **Paging:** fixed page size 20. Previous and Next buttons (`outline`, `h-control-sm`), disabled at the ends, and a count like "1–20 of 57" in `tabular-nums`.
- **States:**
  - First load: "Loading…" in the table body.
  - No rows and no filters: the "no rows" message.
  - No rows with filters: the "no match" message and a "Clear filters" button, which clears every filter.
  - Error: the red alert from `src/components/error-alert.tsx` with the server's message and request ID ([usage.md](../engineering/design-system/usage.md#messages)). A 401 is already handled by FE T005.
- Right-aligned columns use `tabular-nums`. Tokens only, no palette colours, no `dark:` classes.
- Out of scope: sorting, column hiding, row selection, page size picker.

## Depends on

- FE T002: Design system setup
- FE T003: API client

## Done when

- [x] The component takes a fetch function, columns and filters, and renders the rows from `items`.
- [ ] Previous and Next page through the list, show "1–20 of N", and are disabled on the first and last page.
- [ ] Typing in a text filter fetches once, 300 ms after typing stops, and older requests are cancelled.
- [ ] Page and filters are in the URL. Reloading keeps them. Changing a filter resets to page 1.
- [ ] Loading, empty, no-match (with "Clear filters") and error states show as described.
- [x] Table rows use `h-row` and the header uses `bg-subtle`.
- [x] No palette colours, `dark:` classes or `any`.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
