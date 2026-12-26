---
name: implement-task
description: Build one frontend task from docs/tasks/ (written by plan-task). First asks which task and whether to use a new branch (and its prefix and base) or the current one. Starts only when the task's Open questions say None, every dependency is in QA or Done and git is clean, marks it In Progress, builds bottom-up (types, API, hooks, components, page), runs npm run lint and npm run typecheck until clean, ticks the Done when items it verified, and marks it QA. When the user later says QA passed, marks it Done and moves it to docs/tasks/done/.
disable-model-invocation: true
---

# Implement a task

Build one task from `docs/tasks/`, then hand it over for QA.

The task file is the contract. It was written with every question answered, so build what it says and nothing else. When the task doesn't cover something, ask rather than guess: a guess turns into code that someone has to find and undo later.

## Where things are

| What | Path (from the frontend repo root) |
|---|---|
| Frontend tasks | `docs/tasks/TXXX-*.md` (To do, In Progress, QA), `docs/tasks/done/TXXX-*.md` (Done), and the index `docs/tasks/README.md` |
| Design system | `docs/engineering/design-system/` (read `usage.md` and `status.md` before building UI) |
| Frontend decisions | `docs/engineering/tdr/` |
| Backend tasks | `../../Backend/node/rolodesk-backend/docs/tasks/` |

## Steps

### 1. Ask which task, and which branch

Before reading or changing anything else, ask the user with AskUserQuestion, and wait for the answers. Ask even if their message seems to name a task, so they confirm it:

1. **Which task?** Offer the To do tasks from `docs/tasks/README.md` as options.
2. **New branch, or stay on the current one?** Name the current branch in the question.

If they choose a new branch, ask in a second round:

3. **Which prefix?** `feature/`, `fix/`, `chore/` or `refactor/`.
4. **Which branch to start from?** Name the current branch in the question.

The branch name is the prefix plus the task file's name without `.md`, for example `feature/T003-pipeline-board`.

Don't work out any of these answers yourself. The branch decides where the work lands, and a wrong guess means moving commits later. If an answer is unclear, or something else about the task needs a decision, ask again.

Then read the task file, and the design-system and TDR docs its How points to.

### 2. Check it can start

Check all of these. If any fails, **stop, change nothing**, and tell the user which check failed and why.

1. **Status is To do.** If it's In Progress, ask the user whether to carry on from where it was left. If it's QA or Done, it's already built: stop.
2. **Open questions says None.** If it lists anything, show the user the questions. They need answers in the task file first.
3. **Every dependency is in QA or Done.** QA is enough: it means the work is built, and the user QAs dependent tasks together (decided by Ahmad on 2026-12-26). Only To do or In Progress blocks. Read each item under Depends on:
   - **FE tasks:** check the `Status` line of the task file. Look in `docs/tasks/` and `docs/tasks/done/`.
   - **Backend tasks:** check the `Status` line in the backend tasks folder.
   - **None (UI only):** nothing to check.

   List any dependency that is To do or In Progress, with its current status.
4. **Git is ready.** The folder is a git repository, and `git status` shows no uncommitted changes. If not, stop and say which. Don't stash, commit or discard anything to get past this: those changes are the user's.

### 3. Set up the branch

- **New branch:** switch to the base branch the user chose, then create and switch to the new branch.
- **Stay on the current branch:** nothing to do.

If any git command fails, stop and show the error.

### 4. Mark it In Progress

Set `Status: In Progress` in the task file and in its row in `docs/tasks/README.md`. The file stays in `docs/tasks/`.

### 5. Build bottom-up

Work in this order, so each layer only uses what is already built and checked:

1. **Types:** TypeScript types for the data, matching the endpoints in the task's How.
2. **API:** Axios functions, one per endpoint.
3. **Hooks:** React hooks that call the API functions and hold loading, error and data state.
4. **Components:** the UI pieces, using shadcn/ui and the design-system tokens and rules.
5. **Page:** the page or route that puts the components together.

Skip any layer the task doesn't need. A UI-only task often starts at components.

While building:

- **Stay inside the task.** If you spot something else that needs fixing, don't fix it. Mention it to the user at the end.
- **Follow the design system.** Tokens instead of palette colours, status colours from `status.md`, the shadcn changes in `usage.md`.
- **Use only endpoints and fields from the task.** If one is missing or doesn't behave as the task says, treat it as a new question.

**A new question while building:** add it under Open questions in the task file, tell the user, and stop. The status stays In Progress. When the user answers, write the answer into the task (in How, or where it fits), set Open questions back to None, and carry on.

### 6. Run lint and typecheck

Run `npm run lint` and `npm run typecheck`. Fix every error and run both again, until both pass with no errors.

Stop, and leave the task In Progress, if:

- a script is missing from `package.json`. Tell the user which one. Don't add it yourself, because how the project is checked is their decision.
- an error can't be fixed without going outside the task, or without breaking a rule in the task or the design system. Show the user the error.

Don't silence errors to get a pass (no `eslint-disable`, `@ts-ignore` or `any` just to make a check quiet). A check that's been switched off hides the problem instead of fixing it.

### 7. Tick Done when

Tick each `Done when` item you verified yourself, for example by reading the code or from the checks in step 6. Leave unticked any you couldn't check, such as something that has to be seen in the browser.

### 8. Mark it QA

Set `Status: QA` in the task file and in its row in `docs/tasks/README.md`. The file stays in `docs/tasks/`: only the user decides when QA has passed.

### 9. Report

Tell the user, in a few short bullets:

- the branch the work is on
- what was built, layer by layer
- that lint and typecheck pass
- which dependencies are still in QA, so they can be QA'd together
- which Done when items are still unticked, and what to check for each in QA
- anything outside the task that you noticed but didn't change
- that you'll move it to Done when they say QA passed

Don't commit. The user commits when they're ready.

## When the user says QA passed

Only when the user says so. Don't decide QA passed yourself, even if every Done when item is ticked.

1. Set `Status: Done` in the task file.
2. Move it with `git mv docs/tasks/TXXX-short-name.md docs/tasks/done/` (plain `mv` if the file isn't tracked yet). Create `done/` if it doesn't exist.
3. In `docs/tasks/README.md`, set the row's status to Done and change its link to `done/TXXX-short-name.md`.
4. Fix any other links to the moved file, for example in other tasks. Links from inside the moved file that go up the tree (`../engineering/...`) need one more `../`.
5. Tell the user the task is Done and which tasks it unblocks. Don't commit unless they ask.
