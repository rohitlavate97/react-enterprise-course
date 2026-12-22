# OpsConsole

Admin dashboard for operations teams – Project 2 of _React: Scratch to Enterprise_ (Phases 08–12).

Status: **Phase 11** – resilient rendering on top of the Phase 10 API layer: per-widget Suspense skeletons and error boundaries with retry, root-level error reporting (`onCaughtError`/`onUncaughtError`), a deferred/transition-based audit-log search, a portal + popover notification tray backed by a `useSyncExternalStore` store, an offline banner, and Strict Mode in tests. In development the API is mocked with MSW.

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
│   ├── notifications/ notification store (useSyncExternalStore) and tray
│   ├── theme/      ThemeProvider, useTheme
│   └── hooks/      useControllableState, useClickOutside, useMediaQuery, useOnlineStatus
└── test/           setup, <dialog> and popover stand-ins for jsdom, portable stories
```
