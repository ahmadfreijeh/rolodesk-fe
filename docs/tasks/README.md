# Tasks

One file per task, numbered T001, T002 and so on. Each task solves one problem, and covers What, Why, How, Depends on, Done when and Open questions.

| Task | Title | Status | Depends on |
|---|---|---|---|
| [T001](done/T001-project-scaffold.md) | Project scaffold | Done | None |
| [T002](done/T002-design-system-setup.md) | Design system setup | Done | FE T001 |
| [T003](done/T003-api-client.md) | API client | Done | Backend TASK-008, FE T001 |
| [T004](done/T004-sign-in-page.md) | Sign-in page | Done | Backend TASK-008, FE T002, FE T003 |
| [T005](done/T005-require-sign-in.md) | Require sign-in | Done | Backend TASK-009, FE T003, FE T004 |
| [T006](done/T006-empty-page-routes.md) | Empty page routes | Done | FE T005 |
| [T007](done/T007-sidebar.md) | Sidebar | Done | FE T005, FE T006 |
| [T008](T008-shared-list-table.md) | Shared list table | To do | FE T002, FE T003 |
| [T009](T009-experts-list-search.md) | Experts list and search | To do | Backend TASK-016, Backend TASK-013, FE T006, FE T008 |
| [T010](T010-expert-details-compliance.md) | Expert details and record compliance | To do | Backend TASK-014, Backend TASK-015, FE T005, FE T009 |

## Adding a task

1. Use the next number, for example `T011-short-name.md`.
2. Use the same sections as the others: What, Why, How, Depends on, Done when, Open questions.
3. Add a row to the table above.

When a task's QA passes, it's set to Done and moved to `done/`, and its link in the table points there.
