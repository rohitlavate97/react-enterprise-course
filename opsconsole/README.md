# OpsConsole

Admin dashboard for operations teams – Project 2 of _React: Scratch to Enterprise_ (Phases 08–12).

Status: **Phase 09** – React Router data mode: sign-in (demo session), role-based navigation and route protection, loaders and actions backed by TanStack Query, users list with filters in the URL, user detail with suspend/reactivate, lazy Settings route with an unsaved-changes blocker, 403/404 pages inside the shell. Mock data only; the API arrives in Phase 10.

Demo sign-in: any active user's e-mail (for example `priya.nair@opsconsole.dev`, administrator) with the password `opsconsole`.

## Scripts

| Command                   | What it does                                                               |
| ------------------------- | -------------------------------------------------------------------------- |
| `npm run dev`             | Development server on http://localhost:5174                                |
| `npm run storybook`       | Storybook on http://localhost:6006                                         |
| `npm run build-storybook` | Static Storybook in `storybook-static/`                                    |
| `npm run check`           | Type-check, lint, format check and tests (including every story, with axe) |
| `npm run build`           | Production build                                                           |

## Structure

```text
src/
├── app/            App composition (shell + providers)
├── features/       dashboard, users, shell menus
├── shared/
│   ├── components/ primitives (Button, Badge, icons)
│   ├── ui/         compound and layout components (+ stories)
│   ├── theme/      ThemeProvider, useTheme
│   └── hooks/      useControllableState, useClickOutside, useMediaQuery
└── test/           setup, <dialog> stand-in for jsdom, portable stories
```
