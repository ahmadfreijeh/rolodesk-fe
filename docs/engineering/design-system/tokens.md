# Tokens

Every token lives in [globals.css](globals.css) as a CSS variable, and is mapped into Tailwind v4 with `@theme`, so `--primary` becomes `bg-primary`, `text-primary` and so on. Names follow shadcn/ui, so its components work without changes. Light mode only.

Colours are Tailwind v4 palette values written in OKLCH. The hex values are close equivalents, for reference only.

## Colour

### Surfaces and text

| Token | Value | Hex | Use |
|---|---|---|---|
| `background` | white | `#ffffff` | Page background |
| `foreground` | zinc 950 | `#09090b` | Main text |
| `card`, `popover` | white | `#ffffff` | Cards, menus, dialogs |
| `subtle` | zinc 50 | `#fafafa` | Table headers, sidebar, page sections |
| `muted` | zinc 100 | `#f4f4f5` | Quiet fills: tabs, skeletons, read-only fields |
| `muted-foreground` | zinc 600 | `#52525b` | Secondary text: labels, help text, timestamps |

### Accent (the only blue)

| Token | Value | Hex | Use |
|---|---|---|---|
| `primary` | blue 600 | `#2563eb` | Primary buttons, links, active nav, checkboxes |
| `primary-foreground` | white | `#ffffff` | Text on `primary` |
| `primary-hover` | blue 700 | `#1d4ed8` | Hover on primary buttons and links |
| `primary-subtle` | blue 50 | `#eff6ff` | Selected table row, active nav item background |
| `ring` | blue 600 | `#2563eb` | Focus ring |

### Neutral actions

| Token | Value | Hex | Use |
|---|---|---|---|
| `secondary` | zinc 100 | `#f4f4f5` | Secondary buttons |
| `secondary-foreground` | zinc 900 | `#18181b` | Text on `secondary` |
| `accent` | zinc 100 | `#f4f4f5` | Hover on menu items, ghost buttons, rows |
| `accent-foreground` | zinc 900 | `#18181b` | Text on `accent` |

`accent` is shadcn's name for the gray hover colour. It is **not** the blue. The blue is `primary`.

### Lines

| Token | Value | Hex | Use |
|---|---|---|---|
| `border` | zinc 200 | `#e4e4e7` | Card edges, dividers, table lines |
| `input` | zinc 300 | `#d4d4d8` | Input, select and checkbox borders |

### Status

Each status has three tokens: the text and icon colour, a light background, and a border.

| Status | Text (`neutral` …) | Background (`…-subtle`) | Border (`…-border`) |
|---|---|---|---|
| `neutral` | zinc 700 `#3f3f46` | zinc 100 `#f4f4f5` | zinc 200 `#e4e4e7` |
| `success` | green 700 `#15803d` | green 50 `#f0fdf4` | green 200 `#bbf7d0` |
| `warning` | amber 700 `#b45309` | amber 50 `#fffbeb` | amber 200 `#fde68a` |
| `danger` | red 700 `#b91c1c` | red 50 `#fef2f2` | red 200 `#fecaca` |

Which status gets which colour is in [status.md](status.md).

### Destructive actions

| Token | Value | Hex | Use |
|---|---|---|---|
| `destructive` | red 600 | `#dc2626` | Delete buttons |
| `destructive-foreground` | white | `#ffffff` | Text on `destructive` |

### Sidebar

`sidebar-*` tokens feed the shadcn sidebar component: zinc 50 background, zinc 950 text, zinc 100 hover, zinc 200 border, blue 600 for the active item and focus ring.

## Contrast

Measured against WCAG 2.2. AA needs 4.5:1 for normal text and 3:1 for large text and icons.

| Text | On | Ratio |
|---|---|---|
| `foreground` | `background` | 19.9:1 |
| `muted-foreground` | `background` | 7.7:1 |
| `muted-foreground` | `subtle` | 7.4:1 |
| `muted-foreground` | `muted` | 7.0:1 |
| `primary-foreground` | `primary` | 5.3:1 |
| `primary-foreground` | `primary-hover` | 6.8:1 |
| `primary` | `background` | 5.3:1 |
| `primary` | `primary-subtle` | 4.8:1 |
| `destructive-foreground` | `destructive` | 4.8:1 |
| `neutral` | `neutral-subtle` | 9.5:1 |
| `success` | `success-subtle` | 4.7:1 |
| `warning` | `warning-subtle` | 4.9:1 |
| `danger` | `danger-subtle` | 5.9:1 |

Pairs that **fail**, so don't use them:

- White text on green 600 (3.2:1) or amber 600 (3.2:1). There are no solid green or amber fills with text on them.
- zinc 500 text on zinc 100 (4.4:1). That's why `muted-foreground` is zinc 600, not shadcn's zinc 500.

Borders: `border` (1.3:1) and `input` (1.5:1) are below the 3:1 WCAG asks for component edges. Inputs stay recognisable through their label, placeholder and blue focus ring. See the trade-offs in [T001](../tdr/T001-design-system.md).

## Typography

Font: **Inter**, loaded with `next/font` as the CSS variable `--font-inter`. Falls back to the system font. Codes such as request IDs use Tailwind's default `font-mono`.

| Role | Class | Size / line height | Weight |
|---|---|---|---|
| Page title | `text-xl font-semibold` | 20 / 28px | 600 |
| Section title, card title | `text-base font-semibold` | 16 / 24px | 600 |
| Body, table cells, inputs | `text-sm` (default on `body`) | 14 / 20px | 400 |
| Labels, table headers | `text-sm font-medium` | 14 / 20px | 500 |
| Badges, help text, captions | `text-xs` | 12 / 16px | 400 or 500 |

- Only three weights: 400, 500, 600.
- Use `tabular-nums` for numbers people compare in columns: fees, rates, credits, budgets, call lengths, dates and times.

## Size and density

Compact, because the CRM is mostly tables and forms.

| Token | Class | Size | Use |
|---|---|---|---|
| `spacing-control` | `h-control` | 32px | Buttons, inputs, selects (default) |
| `spacing-control-sm` | `h-control-sm` | 28px | Buttons inside table rows, toolbar filters |
| `spacing-control-lg` | `h-control-lg` | 36px | The main button on the sign-in page |
| `spacing-row` | `h-row` | 36px | Table rows |

Spacing uses Tailwind's 4px scale. Common values:

| Where | Class |
|---|---|
| Inside a control, icon to label | `gap-1.5` (6px) |
| Between fields in a form | `gap-4` (16px) |
| Card padding | `p-4` (16px) |
| Page padding | `px-6 py-6` (24px) |
| Between page sections | `gap-6` (24px) |

## Radius

| Class | Size | Use |
|---|---|---|
| `rounded-sm` | 4px | Badges, checkboxes |
| `rounded-md` | 6px | Buttons, inputs, selects, menu items |
| `rounded-lg` | 8px | Cards, popovers, menus, dialogs |
| `rounded-xl` | 12px | Not used. shadcn cards default to it: change them to `rounded-lg` |
| `rounded-full` | | Avatars only |

## Shadow

Borders separate things, not shadows.

| Class | Use |
|---|---|
| none | Cards, tables, the sidebar |
| `shadow-xs` | Buttons and inputs (shadcn default) |
| `shadow-md` | Menus, popovers, select lists |
| `shadow-lg` | Dialogs |
