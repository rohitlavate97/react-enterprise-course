# Phase 09 – React Router (Data Mode): handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 09 delivered. Next: Phase 10 – REST API Integration and Server State.

REPO: tags phase-01..09-end. opsconsole v0.2.0: 71 tests, 13 files. peopledesk unchanged.
ADDED: react-router 8.5.5, @tanstack/react-query 5.108. Bundle 75 → 121 kB gzip.
ROUTING (app/routes.tsx, createRoutes(queryClient)): /login (loginLoader, loginAction),
  /logout (action: signOut + queryClient.clear()), / id=root (middleware requireUser,
  rootLoader {user}, RootLayout, errorElement) → pathless errorElement → index Overview,
  users (crumb) → index UsersPage | :userId UserDetailPage (loader, action), roles, audit,
  settings (lazy object form, loader assertPermission), * (404 loader).
AUTH: features/auth/session.ts DEMO session (sessionStorage id, DEMO_PASSWORD 'opsconsole',
  generic error, suspended refused), permissions.ts ROLE_PERMISSIONS (ADMIN all; OPERATOR
  users:view/suspend, audit:view; VIEWER users:view), middleware.ts (userContext =
  createContext<User>(), requireUser redirect with encoded redirectTo, assertPermission →
  data(403), safeRedirectTarget).
DATA: api/mockDb.ts (async, setLatency, resetDb, getUsers(filters), getUser, setUserStatus
  appends audit). features/users/queries.ts (usersQuery, userQuery, rolesQuery, auditQuery,
  filtersFromSearch). Loaders: queryClient.query({...q, staleTime:'static'}); components
  useSuspenseQuery. Action invalidates ['users'], ['audit'].
UI: RootLayout (role-filtered NAV_ITEMS, NavLink SideNav, progress bar, aria-busy,
  RouteBreadcrumbs via handle.crumb, focus <main> on path change, ScrollRestoration);
  RouteErrorPage (404/403/other); UsersPage (Form GET filters keyed by URL, pending dim);
  UserDetailPage (fetcher + ConfirmDialog, no action on admins/self); SettingsPage
  (useBlocker + ConfirmDialog). Overview replaces DashboardPage (UsersPanel removed).
TESTS: test/renderApp.tsx (memory router, real routes, fresh QueryClient/db, as admin|
  operator|viewer); setup stubs window.scrollTo.
LINT: only-throw-error allows Response + react-router DataWithResponseInit.
FINDINGS: permission middleware → 403 loses shell (moved to loaders); crumb crash on
  missing loader data; ensureQueryData deprecated (5.108) → query({staleTime:'static'});
  lazy chunk downloaded even on 403.
NEXT: Phase 10 – API service layer, OpenAPI types, MSW, JWT access+refresh, error
  normalisation, TanStack Query deep dive, server-side pagination/sorting/filtering.
```
