# Status colours

Green, amber and red are used only for status. Blue is never a status colour. It's kept for actions and selection.

## The rule

- **Gray** for in-progress and ended-without-result states. Most of the screen stays gray.
- **Green** for a good end result.
- **Amber** for "act soon".
- **Red** for "blocked" or "broken".

Anything not listed below is gray (`neutral`).

## Map

### Pipeline stages (PRD 02)

| Stage | Colour |
|---|---|
| Sourced | gray |
| Screened | gray |
| Proposed | gray |
| Selected | gray |
| Scheduled | gray |
| Completed | green |
| Rejected | red |
| Withdrawn | gray |

### Call status (PRD 04)

| Status | Colour |
|---|---|
| Scheduled | gray |
| Completed | green |
| Void | gray |

### Expert compliance (PRD 03, PRD 05)

| Status | Colour |
|---|---|
| Complete | green |
| Not complete | red |
| Expiring soon | amber |

Expiring soon is its own badge (the daily job sets it), so it's shown **next to** the Complete badge, not instead of it.

### Project (PRD 03, PRD 04)

| Status | Colour |
|---|---|
| Open | green |
| Closed | gray |
| Over budget | red |

Over budget is its own badge, shown next to Open or Closed.

### Payment markers (PRD 04)

| Marker | Colour |
|---|---|
| Paid | green |
| Not paid | gray |
| Charged | green |
| Not charged | gray |

### Errors and blocked actions

| Case | Colour |
|---|---|
| A rule blocks a move or booking (restricted company, compliance, budget) | red |
| A server error, with its request ID (PRD 05) | red |
| A form field that fails validation | red |

## Badge classes

One badge per status, built from the status tokens in [tokens.md](tokens.md):

| Colour | Classes |
|---|---|
| gray | `bg-neutral-subtle text-neutral border-neutral-border` |
| green | `bg-success-subtle text-success border-success-border` |
| amber | `bg-warning-subtle text-warning border-warning-border` |
| red | `bg-danger-subtle text-danger border-danger-border` |

Shared badge shape: `inline-flex items-center gap-1 h-5 px-1.5 rounded-sm border text-xs font-medium`.

## Rules

- **Never colour alone.** A badge always has its word ("Rejected", "Over budget"). Red and green look alike to many colour-blind people.
- **No solid status fills.** White on green or amber fails contrast (see [tokens.md](tokens.md)). Badges are always a light background with dark text.
- **Don't colour whole rows** by status. Put the badge in a status column.
- **Same status, same colour, everywhere:** table, detail page, pipeline board and audit trail.
