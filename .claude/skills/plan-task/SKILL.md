---
name: plan-task
description: Plan frontend work as task files in docs/tasks/ (T001, T002, ...), one problem per task, each with What, Why, How, Depends on, Done when and Open questions, plus the README index. Reads the frontend docs, the backend task it relies on and the backend API file first, asks every open question before writing, and writes a backend-dependent task only when that backend task is in QA or Done.
disable-model-invocation: true
---

# Plan a task

Turn the user's request into one or more task files in `docs/tasks/`, and add each one to `docs/tasks/README.md`.

The user wants **zero assumptions**. Every fact in a task comes from the docs, the backend task, the API file or the user's own answers. If something isn't written down anywhere, it's a question for the user, not a gap to fill. A wrong guess in a task gets built, so asking is always cheaper.

## Where things are

| What | Path (from the frontend repo root) |
|---|---|
| Frontend docs | `docs/` (design system in `docs/engineering/design-system/`, decisions in `docs/engineering/tdr/`, and `docs/engineering/architecture.md` once it exists) |
| Frontend tasks | `docs/tasks/` (To do, In Progress, QA), `docs/tasks/done/` (Done), and the index `docs/tasks/README.md` |
| Backend repo | `../../Backend/node/rolodesk-backend/` |
| Backend tasks | `../../Backend/node/rolodesk-backend/docs/tasks/` |
| Backend API file | In the backend's `docs/`. It doesn't exist yet. See step 3 |

Task IDs (T001) look like the TDR IDs (also T001). The folder tells them apart. When a task mentions another task or record, always say which one: "Backend T004", "FE T002", "TDR T001".

## Steps

### 1. Read the frontend docs

Read `docs/README.md`, everything under `docs/engineering/`, `docs/tasks/README.md` and the existing tasks, in both `docs/tasks/` and `docs/tasks/done/`. This tells you:

- how the frontend is built, and which design rules the UI must follow
- whether a task for this already exists (if it does, tell the user and stop, rather than writing a duplicate)
- the next free task number, counting tasks in `done/` too

### 2. Decide whether the work needs the backend

- **UI only:** layout, components, styling, or anything that needs no endpoint. Go to step 4.
- **Needs the backend:** it reads or changes data through the API. Do step 3 first.

If you can't tell, ask the user.

### 3. Check the backend task and the API file (backend-dependent work only)

1. **Find the backend task.** Use the one the user mentioned. If they didn't mention one, ask which backend task this work relies on. Read it from the backend tasks folder.
2. **Check its status.** Its `Status` line must be **QA** or **Done**. If it's anything else, or the task can't be found, **stop and write nothing.** Tell the user which backend task this is waiting on and its current status. A frontend task written against unfinished backend work would describe endpoints that may still change.
3. **Read the API file** for the endpoints this work uses: method, path, input, response and errors. If you can't find the API file, ask the user where it is. If an endpoint the work needs isn't in it, ask. Never invent an endpoint, a field or an error.

### 4. Split into tasks, one problem each

A task solves **one problem**: one outcome that can be built, reviewed and checked on its own. Signs a task should be split:

- its What needs "and" to describe two different outcomes
- part of it could ship without the rest
- it mixes UI-only work with backend-dependent work

Keep the split for the questions in step 5, so the user can approve it.

### 5. Ask every open question, before writing anything

List everything the task needs that isn't in the docs, the backend task or the API file. Typical gaps:

- what the user sees: copy, empty states, loading, errors
- which roles see or can do what, where the PRD doesn't say
- edge cases and limits
- which design-system parts to use, where the docs allow more than one
- the proposed split into tasks

Ask with AskUserQuestion: multiple choice (the user prefers it), up to 4 questions per call, as many rounds as needed. Put a recommended option first and mark it "(Recommended)". Make each question stand on its own, naming the screen or record it's about.

Read the answers carefully. A free-text answer may change the plan or raise a new question. If it does, ask again. Don't write a task file until every question has an answer.

### 6. Write the task files

One file per task: `docs/tasks/TXXX-short-name.md`, using the next free number. Write in short, plain words, like the other docs in the repo.

```markdown
# TXXX: <Short title>

- **Status:** To do
- **Date:** YYYY-MM-DD

## What

<The one problem this task solves, and what the user can do once it's done. A few lines.>

## Why

<Why it's needed, with a link to the source: a PRD section, a TDR, or "Decided by <user> on YYYY-MM-DD". Never a reason you made up.>

## How

- <The approach in a few bullets: screens, components, design-system tokens and rules to follow.>
- <For backend work: each endpoint as `METHOD /path`, from the API file.>
- <The user's answers from step 5, where they shape the approach.>

## Depends on

- <"Backend T004: <title> (QA)", "FE T002: <title>", or "None (UI only)".>

## Done when

- [ ] <A check someone can tick by looking at the app or the code.>
- [ ] <...>

## Open questions

None
```

`Open questions` is always **None** when the file is written, because step 5 answered everything. The implement-task skill starts only when it says None, and adds any new question it finds while building.

Status values: **To do**, **In Progress**, **QA**, **Done**. New tasks start at To do, in `docs/tasks/`. A task moves to `docs/tasks/done/` only when the user says its QA passed (the implement-task skill does the move).

### 7. Update the index

Add one row per new task to `docs/tasks/README.md`. If the file doesn't exist, create it like this, and add a `tasks/` row to `docs/README.md`:

```markdown
# Tasks

One file per task, numbered T001, T002 and so on. Each task solves one problem, and covers What, Why, How, Depends on, Done when and Open questions.

| Task | Title | Status | Depends on |
|---|---|---|---|
| [T001](T001-short-name.md) | <Title> | To do | <Backend T004, or None> |

## Adding a task

1. Use the next number, for example `T002-short-name.md`.
2. Use the same sections as the others: What, Why, How, Depends on, Done when, Open questions.
3. Add a row to the table above.

When a task's QA passes, it's set to Done and moved to [done/](done/), and its link in the table points there.
```

### 8. Report

Tell the user, in a few lines, which task files were written, one line each. Don't repeat the tasks' contents.
