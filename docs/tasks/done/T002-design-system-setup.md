# T002: Design system setup

- **Status:** Done
- **Date:** 2026-12-25

## What

Wire the design system into the app: shadcn/ui, the tokens in `globals.css` and the Inter font. Once done, the home page is a simple check page that shows the tokens and font working.

## Why

The design system is set in [TDR T001](../../engineering/tdr/T001-design-system.md), and the setup steps are in [usage.md](../../engineering/design-system/usage.md#setup). The check page was decided by Ahmad on 2026-12-25.

## How

- Follow the setup steps in [usage.md](../../engineering/design-system/usage.md#setup):
  1. Run `shadcn init` with the **Radix** component library and the **Nova** preset. Decided by Ahmad on 2026-12-25.
  2. Replace the app's `globals.css` with [docs/engineering/design-system/globals.css](../../engineering/design-system/globals.css). Keep any extra `@import` lines shadcn added, such as `tw-animate-css`.
  3. Load Inter in the root layout with `next/font/google`, as the variable `--font-inter`, and add its `variable` class to `<html>`.
- Remove the `create-next-app` demo content and the Geist font.
- Add the shadcn **Button** with the changes in [usage.md](../../engineering/design-system/usage.md#changes-to-shadcn-components): default `h-control`, small `h-control-sm`, large `h-control-lg`.
- Home page (a check page, replaced later):
  - a page title, `text-xl font-semibold`
  - one primary (`default`) button
  - the four status badges (gray, green, amber, red) with a word on each, using the classes and shape in [status.md](../../engineering/design-system/status.md#badge-classes)
  - page padding `p-6`, sections `gap-6`
- Follow the colour rules: tokens only, no palette colours (`bg-blue-600`, `text-zinc-500`), no `dark:` classes.

## Depends on

- FE T001: Project scaffold

## Done when

- [x] `components.json` exists from `shadcn init`.
- [x] The app's `globals.css` matches the design-system file, plus only the extra `@import` lines shadcn added.
- [x] Inter is loaded with `next/font/google` as `--font-inter`, and the page text renders in Inter.
- [x] No Geist font or `create-next-app` demo content is left.
- [x] The Button uses `h-control`, `h-control-sm` and `h-control-lg` for its sizes.
- [x] The home page shows the title, a blue primary button and the four labelled status badges.
- [x] No palette colour classes and no `dark:` classes in `src/`.
- [x] `npm run build`, `npm run lint` and `npm run format:check` pass.

## Open questions

None
