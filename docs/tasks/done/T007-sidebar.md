# T007: Sidebar

- **Status:** Done
- **Date:** 2026-12-26

## What

Add a left sidebar on every signed-in page, with links to Home, Experts, Clients and Projects, the signed-in user, and Sign out.

## Why

The layout has a sidebar on the left ([usage.md](../../engineering/design-system/usage.md#layout)), and users need a way to reach the pages from FE T006. The contents below were decided by Ahmad on 2026-12-26.

## How

- Shown on every page except `/login`. Content sits next to it on `bg-background`.
- Style: `bg-sidebar` with a right border ([usage.md](../../engineering/design-system/usage.md#layout)).
- **Top:** the app name "Rolodesk" as plain text.
- **Links:** Home (`/`), Experts (`/experts`), Clients (`/clients`), Projects (`/projects`).
  - The active link is blue (`primary`), as the active nav item in [usage.md](../../engineering/design-system/usage.md#colour-rules).
  - Active by section: Projects is active on `/projects` and `/projects/[id]`. Home is active only on `/`.
- **Bottom:** the signed-in user's name and role (from FE T005), and the Sign out button, moved from the home page. Sign out works as it does now.
- **Home page:** shows only the page title "Home". The name, role and Sign out button are removed from it.
- No role checks: every signed-in user sees all links.

## Depends on

- FE T005: Require sign-in
- FE T006: Empty page routes

## Done when

- [x] Every signed-in page shows the sidebar. `/login` doesn't.
- [x] The sidebar shows "Rolodesk", the four links, the user's name and role, and Sign out.
- [x] Each link opens its page, and the current section's link is blue, including Projects on `/projects/123`.
- [x] Sign out in the sidebar clears the token and goes to `/login`.
- [x] The home page shows only the title "Home".
- [x] No palette colours or `dark:` classes are used.
- [x] `npm run build`, `npm run lint`, `npm run typecheck` and `npm run format:check` pass.

## Open questions

None
