# Phase 08 – Composition and Reusable Component Architecture: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 08 delivered. OpsConsole started. Next: Phase 09 – React Router (data mode).

REPO: react-enterprise-course/ (tags phase-01..08-end). peopledesk v0.7.0 (complete).
  opsconsole v0.1.0: 54 tests (40 + 14 stories with axe), 10 files. Port 5174; Storybook 6006.
OPSCONSOLE SETUP: config copied from PeopleDesk (TS 6.0, ESLint 10, Vite 8, Tailwind 4,
  Vitest 5) + storybook/@storybook/react-vite/addon-a11y/addon-docs/eslint-plugin-storybook
  11.0.7. tsconfig.app includes .storybook/**/*.ts(x). Brand colour indigo. React Compiler
  NOT enabled (lint rules only) – Phase 16.
SHARED: components/Button (dark variants), Badge, icons (+Menu, Home, Shield, List,
  ChevronDown, Sun, Moon). hooks/useControllableState, useClickOutside, useMediaQuery
  (useSyncExternalStore). theme/theme.ts (THEME_STORAGE_KEY 'opsconsole:theme'),
  ThemeContext (useTheme), ThemeProvider (defaultPreference, storageKey|null; html .dark;
  inline no-flash script in index.html). index.css: @custom-variant dark, dialog::backdrop,
  html:has(dialog[open]) overflow hidden.
UI: modal/ (Modal.tsx named parts + index.ts Object.assign; native <dialog>, onCancel
  preventDefault → onOpenChange(false), backdrop click, content only while open),
  tabs/ (controlled/uncontrolled, roving tabindex, panels kept with hidden),
  dropdown/ (menu button pattern, menuitemradio via checked, Escape stopPropagation,
  close before onSelect), shell/AppShell (brand/navigation/headerActions slots, skip link,
  mobile toggle), shell/SideNav (aria-current; Phase 09 → NavLink), DataTable<Row>
  (column cell render props), ConfirmDialog.
FEATURES: users/ (User, Role, mock USERS/ROLES/AUDIT_EVENTS, UsersPanel), dashboard/
  (DashboardPage with stat cards, status region, Tabs Users/Roles/Audit), shell/ThemeMenu
  (context), UserMenu (props; Sign out disabled until Phase 09). App = ThemeProvider +
  AppShell; CURRENT_USER = USERS[0].
TESTS: test/dialogPolyfill.ts (test-only showModal/close/Escape→cancel); stories.test.tsx
  portable stories; vite test.env VITEST_STORYBOOK='false' + server.deps.inline addon-a11y.
FINDINGS: Object.assign compound breaks Fast Refresh lint → index.ts assembly; a11y addon
  silently passed violations until env flag + inline; jsdom lacks showModal (Chrome checks
  passed: :modal, focus contained, Escape, focus return, no-flash theme).
NEXT: Phase 09 – createBrowserRouter, layouts, NavLink in SideNav, routes for overview,
  users, roles, audit, settings, login, 403/404; role-filtered navigation; loaders/actions.
```
