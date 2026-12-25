# Using the design system

How to apply the tokens in [tokens.md](tokens.md) with Tailwind v4 and shadcn/ui.

## Setup

Once the Next.js app exists:

1. Run `shadcn init`.
2. Replace the app's `globals.css` with [globals.css](globals.css). Keep any extra `@import` lines shadcn added, such as `tw-animate-css`.
3. Load Inter in the root layout with `next/font/google`, as the variable `--font-inter`, and add its `variable` class to `<html>`.
4. When adding a shadcn component, apply the size and radius changes below.

## Colour rules

- **Use tokens, not palette colours.** Write `bg-primary` or `text-muted-foreground`, never `bg-blue-600` or `text-zinc-500`. If no token fits, add one to `globals.css` and `tokens.md` first.
- **One blue.** Blue means "you can act here" or "this is selected": primary buttons, links, the active nav item, selected rows, checkboxes, focus rings. Nothing else is blue.
- **Status colours only for status.** Green, amber and red follow [status.md](status.md). Don't use them for decoration, icons or charts.
- **No dark mode.** Don't add `dark:` classes.

## Changes to shadcn components

| Component | Change |
|---|---|
| Button, Input, Select, Combobox | Default height `h-9` → `h-control`. Small size → `h-control-sm`. Large size → `h-control-lg` |
| Table row | `h-row`. Header row on `bg-subtle` |
| Card | `rounded-xl` → `rounded-lg`. Remove the shadow |
| Badge | Use the four status badges in [status.md](status.md) instead of shadcn's variants |

## Buttons

| Variant | When |
|---|---|
| `default` (blue) | The main action in an area: "Save", "Book call", "Move to Screened". At most one per form, dialog or toolbar |
| `secondary` / `outline` | Other actions next to it: "Cancel", "Export" |
| `ghost` | Actions inside table rows and toolbars |
| `destructive` (red) | Delete only, and always behind a confirm dialog |
| `link` | Inline actions inside text |

## Text

- Page title: `text-xl font-semibold`. One per page.
- Labels and help text: `text-muted-foreground`.
- Money, credits, call lengths, dates and times: `tabular-nums`, right-aligned in tables.
- Fees show the currency code: `225.00 EUR`, `1500 JPY`. Decimals follow the currency (PRD 04).
- Call times are shown in the user's own time zone (PRD 04).
- Links: `text-primary hover:text-primary-hover hover:underline`.

## Layout

- Sidebar on the left (`bg-sidebar`, right border), content on `bg-background`.
- Content areas are separated by `border` lines and spacing, not shadows or coloured backgrounds.
- Page padding `p-6`, gap between sections `gap-6`, card padding `p-4`.

## Forms

- Label above the field, `text-sm font-medium`.
- Help text under the field, `text-xs text-muted-foreground`.
- Error under the field, `text-xs text-danger`, and the field border `border-danger`.
- Focus: shadcn's ring, which uses `ring` (blue).
- Read-only values, such as a closed project's fields, are plain text, not disabled inputs.

## Messages

- **A rule blocks an action** (PRD 02: "the RA sees a plain message saying why"): show the server's message in a red alert (`bg-danger-subtle text-danger border-danger-border`) where the action was tried.
- **A server error** (PRD 05): the same red alert, with the request ID under the message in `font-mono text-xs text-muted-foreground`, so the user can report it.
- **Success:** a short toast in neutral colours. No green toast for routine saves.

## Accessibility

- Text pairs meet WCAG AA (contrast table in [tokens.md](tokens.md)). Check any new pair before using it.
- Never use colour alone to show meaning. Badges always have a word.
- Every control has a visible label, or an `aria-label` for icon-only buttons.
- Keep shadcn's focus rings. Don't remove `outline` or `ring` styles.
