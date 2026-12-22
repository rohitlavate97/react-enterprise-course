# OpsConsole

Admin dashboard for operations teams – Project 2 of _React: Scratch to Enterprise_ (Phases 08–12).

Status: **Phase 08** – application shell, reusable compound components (`Modal`, `Tabs`, `Dropdown`), theme provider with light/dark/system modes, and Storybook documentation. Mock data only; routing arrives in Phase 09 and the API in Phase 10.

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
