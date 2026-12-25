# T001: Project scaffold

- **Status:** Done
- **Date:** 2026-12-25

## What

Create the Next.js app in this repo, with linting and formatting, so later tasks have a project to build in. Once done, `npm run dev` starts the app and the lint and format scripts run clean.

## Why

The stack is set in [TDR T001](../../engineering/tdr/T001-design-system.md): Next.js, React, Tailwind CSS v4 and shadcn/ui. The choices below were decided by Ahmad on 2026-12-25.

## How

- Create the app with `create-next-app` in the repo root: **TypeScript**, **App Router**, **Tailwind CSS**, code in a **`src/`** folder (`src/app`, later `src/components`, `src/lib`).
- Package manager: **npm**. Commit `package-lock.json`.
- Node version: match the backend, which pins `"node": ">=22 <23"`. Add the same `engines` field to `package.json` and a `.nvmrc` with `22`.
- Linting: the Next.js ESLint config from `create-next-app`.
- Formatting: Prettier, with `eslint-config-prettier` so the two don't clash. Add a `.prettierignore` for build output.
- npm scripts: `dev`, `build`, `start`, `lint`, `typecheck` (`next typegen && tsc --noEmit`, so Next's generated route types such as `LayoutProps` exist on a fresh checkout; decided by Ahmad on 2026-12-25), `format` (write) and `format:check`.
- Keep the existing `docs/`, `.claude/` and `.gitignore`. Merge any `.gitignore` lines `create-next-app` adds.
- Out of scope: the design system (FE T002), tests (decided: not now), and the Axios API client.

## Depends on

- None (UI only)

## Done when

- [x] `npm install` then `npm run dev` starts the app with no errors.
- [x] `npm run build` succeeds.
- [x] `npm run lint`, `npm run typecheck` and `npm run format:check` pass.
- [x] App code is under `src/app`, using the App Router and TypeScript.
- [x] `package.json` has `"engines": { "node": ">=22 <23" }` and `.nvmrc` says `22`.
- [x] `package-lock.json` is committed. No other lock file exists.
- [x] `docs/` and `.claude/` are unchanged.

## Open questions

None
