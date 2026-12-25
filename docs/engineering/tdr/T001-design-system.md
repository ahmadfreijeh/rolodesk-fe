# T001: Design system

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

The frontend is built with Next.js, React hooks, Axios, Tailwind CSS v4 and shadcn/ui. The CRM is used by internal staff all day, mostly through tables and forms: experts, projects, pipelines, calls and fees (PRDs 01 to 04). Several screens need clear status signals: pipeline stages, call status, compliance, Expiring soon, and Over budget. We needed one visual language before building screens, so every screen looks and behaves the same.

## Decision

- **Look:** a clean, minimal SaaS dashboard. Light mode only.
- **Neutrals:** Tailwind's Zinc scale.
- **Accent:** one blue, Blue 600 (`#2563eb`), for actions and selection only.
- **Status:** green, amber and red, used only for status. In-progress states are gray. The full map is in [status.md](../design-system/status.md).
- **Font:** Inter, loaded with `next/font`.
- **Density:** compact. 14px body text, 32px buttons and inputs, 36px table rows, 6px corner radius on controls.
- **Tokens:** CSS variables in one `globals.css`, using shadcn's names plus our status tokens, mapped into Tailwind v4 with `@theme`. No JSON or TypeScript copy.
- **Contrast:** every text pair meets WCAG AA.

Details are in [design-system/](../design-system/README.md).

## Why

The reasons below are the ones given with each option when it was chosen.

- **Zinc:** very slightly cool, almost neutral, and the shadcn default, so fewer overrides.
- **Blue 600:** passes WCAG AA for text and buttons on white, and is a common SaaS blue.
- **Gray for in-progress states:** only end results and warnings get colour, so problems stand out.
- **Inter:** very readable at small sizes, with tabular numbers for fees and credits.
- **Compact:** the CRM is mostly tables and forms, so more rows fit on screen.
- **CSS variables only:** one source of truth, which Tailwind and shadcn both read directly.

## Alternatives considered

- **Grays:** Neutral (pure gray), Slate (blue-tinted), Gray (between Zinc and Slate).
- **Blue:** Blue 700 (darker), Blue 500 (brighter, but fails AA for small text on white).
- **Status map:** amber for stages waiting on someone else, or colour only for compliance, budget and errors.
- **Font:** Geist (the create-next-app default), the system font stack.
- **Density:** Comfortable (36px controls, 8px radius, close to shadcn defaults), Roomy (16px text, 40px controls).
- **Token format:** CSS plus a `tokens.json` copy for design tools, or CSS plus a TypeScript status map.

## Trade-offs

- **Muted text is darker than shadcn's.** shadcn's zinc 500 fails AA on zinc 100 (4.4:1), so `muted-foreground` is zinc 600. Secondary text has less contrast with main text than in stock shadcn.
- **No solid green or amber.** White text on them fails AA, so status badges are always a light background with dark text.
- **Light borders.** Input and divider borders are below the 3:1 WCAG asks for component edges. Inputs rely on their labels and the blue focus ring instead. A darker `input` token would fix this but looks heavier.
- **shadcn components need small edits.** Compact sizes and the card radius differ from shadcn's defaults, so each added component needs the changes listed in [usage.md](../design-system/usage.md).
- **"accent" is confusing.** shadcn uses `accent` for the gray hover colour, while our accent colour is `primary`. We kept shadcn's names so its components work unchanged.
- **No dark mode.** Adding one later means a second set of values for every token and a check of every pair.
- **No chart colours.** Status colours aren't for charts, and v1 has no charts. They'll need their own tokens if charts are added.
