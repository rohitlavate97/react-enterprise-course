# OpsConsole

Admin dashboard for operations teams – Project 2 of _React: Scratch to Enterprise_ (Phases 08–12).

Status: **Phase 10** – talks to the OpsConsole API (`api/openapi.yaml`): Axios service layer with generated types and runtime validation, access token in memory, rotating refresh token in an httpOnly cookie with CSRF header, silent refresh with a single-flight queue, RFC 9457 error normalisation, TanStack Query with server-side pagination, sorting, filtering, debounced search and optimistic updates. In development the API is mocked with MSW.

Mock sign-in: `priya.nair@opsconsole.dev` (administrator), `arjun.mehta@opsconsole.dev` (operator) or `fatima.shaikh@opsconsole.dev` (viewer), password `opsconsole`. Regenerate API types with `npm run api:types`.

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
