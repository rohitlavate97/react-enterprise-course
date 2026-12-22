# OpsConsole

Admin dashboard for operations teams – Project 2 of _React: Scratch to Enterprise_ (Phases 08–12).

Status: **Phase 12 – complete (v1.0.0)**. State lives where it belongs: server data in TanStack Query, the theme in React context, display preferences and the session in Zustand (persisted preferences, cross-tab sync, sign-out in one tab signs out all), and the notification inbox and the multi-step _Invite users_ workflow in Redux Toolkit (entity adapter, async thunks with injected dependencies, listener middleware). Phase 11 added error and Suspense boundaries, concurrent search and a notification tray. In development the API is mocked with MSW.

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
├── app/            App composition: providers, routes, Redux store, session events
├── features/       auth (session, Zustand), users, invitations (Redux wizard),
│                   notifications (Redux inbox), overview, audit, settings, shell
├── shared/
│   ├── components/ primitives (Button, Badge, icons)
│   ├── ui/         compound and layout components (+ stories)
│   ├── notifications/ toast store (useSyncExternalStore) and tray
│   ├── preferences/ Zustand preferences store (persisted, cross-tab)
│   ├── theme/      ThemeProvider, useTheme
│   └── hooks/      useControllableState, useClickOutside, useMediaQuery, useOnlineStatus
└── test/           setup, <dialog> and popover stand-ins for jsdom, portable stories
```
