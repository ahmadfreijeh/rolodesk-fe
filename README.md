# rolodesk-fe

Frontend for the Rolodesk CRM.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS v4 and shadcn/ui.

## Getting started

You need Node 22 (see `.nvmrc`) and npm.

```bash
nvm use
npm install
cp .env.example .env.local
npm run dev
```

The app runs at http://localhost:3001 and calls the backend at `NEXT_PUBLIC_API_URL` (http://localhost:3000 in `.env.example`).

## Scripts

| Script                 | What it does                               |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Start the dev server                       |
| `npm run build`        | Build for production                       |
| `npm run start`        | Run the production build                   |
| `npm run lint`         | Check the code with ESLint                 |
| `npm run typecheck`    | Generate Next.js route types and run `tsc` |
| `npm run format`       | Format the code with Prettier              |
| `npm run format:check` | Check formatting without changing files    |

## Docs

See [docs/](docs/README.md) for the design system, the technical decision records and the tasks. The product requirements are in the backend repo, `rolodesk-backend/docs/prd/`.
