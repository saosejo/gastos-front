# gastos-front

Load the `solid-principles` and `dry-principle` skills before any code work. They live in `.claude/skills/`; if they are not listed as skills, read their `SKILL.md` files.

## Commands

```bash
npm install
npm run dev                                # http://localhost:5173
npm run qa                                 # same, with the QA settings in .env.qa
npm run lint                               # 11 errors remain (any types, case blocks)
npm run typecheck                          # must pass; npm run build runs it first
npm test                                   # Vitest, tests sit next to the code as *.test.ts
npm run build
```

## Environment (`.env`)

`VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_REDIRECT_URI` (declared in `src/env.d.ts`).

## Structure (`src/`)

| Folder | Holds |
|---|---|
| `api/` | HTTP requests (`auth.ts`, `expenseApi.ts`) |
| `hooks/` | State and actions (`useAuth`, `useExpenseLists`) |
| `components/<feature>/` | UI grouped by feature |
| `pages/`, `routes/` | Screens and routing |
| `types/` | Shared types |
| `utils/` | Pure logic |

## UI conventions

- Mobile first, styled with Tailwind. Icons come from `lucide-react`.
- `@tailwindcss/forms` is not installed, so inputs need `border` as well as a border color.
- Every async action shows loading, success or failure to the user. Don't only log errors.
- Confirm destructive actions.
- Icon-only buttons need an `aria-label`.

