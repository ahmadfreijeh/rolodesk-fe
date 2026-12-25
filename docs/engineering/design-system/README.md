# Design system

A clean, minimal SaaS dashboard look: zinc grays, one blue accent, and green, amber and red only for status. Light mode only. Compact, for a CRM that's mostly tables and forms. Decision: [T001](../tdr/T001-design-system.md).

| File | What's in it |
|---|---|
| [globals.css](globals.css) | The tokens as CSS variables, mapped into Tailwind v4 with `@theme`. Copied into the app when it's set up |
| [tokens.md](tokens.md) | Every token: colour, contrast, typography, sizes, radius, shadow |
| [status.md](status.md) | Which colour each PRD status gets, and the badge classes |
| [usage.md](usage.md) | How to use the tokens with shadcn/ui: buttons, text, forms, messages |
