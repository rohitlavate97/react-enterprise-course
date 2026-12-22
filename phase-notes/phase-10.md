# Phase 10 – REST API Integration and Server State: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 10 delivered. Next: Phase 11 – Advanced React Concepts.

REPO: tags phase-01..10-end. opsconsole v0.3.0: 85 tests, 14 files. peopledesk unchanged.
ADDED: axios 1.22.0, msw 3.0.13 (dev), openapi-typescript 7.13.0 (dev, override
  {"openapi-typescript":{"typescript":"$typescript"}}), @tanstack/react-query-devtools 5.108.9.
  Bundle 121 → 167 kB gzip (536 kB min; Vite chunk warning; Phase 16 splits).
CONTRACT: api/openapi.yaml → src/api/schema.d.ts (npm run api:types; lint/prettier ignore).
  /auth/login|refresh|logout|me, /users (PagedModel; page 0-based, size, sort=f,dir, q,
  role, status), /users/{id} GET/PATCH {status}, /roles, /audit-events (array).
API LAYER (src/api): tokenStore (memory), schemas (Zod satisfies generated types), errors
  (ApiError kind http|network|timeout|canceled|invalid-response, status, fieldErrors,
  traceId; toApiError; parseResponse), http (authHttp + http, baseURL /api/v1, 15 s,
  withCredentials, XSRF-TOKEN→X-XSRF-TOKEN, Bearer interceptor, 401 → single-flight
  refreshAccessToken → replay once; refresh failure → clear + onSessionExpired),
  endpoints (login, logout, getMe, listUsers, getUser, updateUserStatus, listRoles,
  listAuditEvents).
MOCKS (src/mocks): data (23 users, SEED ids …0001–0005, ROLE_PERMISSIONS, db, resetData,
  DEMO_PASSWORD), auth (token maps, rotation, refresh table in sessionStorage
  'msw:refresh-tokens', expireAllAccessTokens, resetAuth), handlers (problem(), latency,
  CSRF, permissions, paging/sort/filter, 409 admin/self, 422), browser (VITE_API_MOCKING),
  node. public/mockServiceWorker.js.
AUTH: session.ts signIn/restoreSession (skip without XSRF cookie)/signOut; permissions
  from /auth/me (users:read|write, roles:manage, reports:view, settings:manage);
  middleware requireUser (async restore), rethrowAsRouteError; main.tsx expiry →
  /login?expired=1&redirectTo=.
QUERY: features/users/queries.ts userKeys, usersQuery (keepPreviousData), userQuery,
  rolesQuery (5 min), auditQuery, PAGE_SIZE 10, listParamsFromSearch (URL 1-based → API
  0-based), parseSort. UsersPage server-side (SortHeader aria-sort, UserFilters debounced
  300 ms + replace, Pagination). useUpdateUserStatus optimistic (cancel, snapshot,
  rollback, invalidate ['users'] + ['audit']). Devtools lazy in dev.
TESTS: setup (MSW onUnhandledFrame:'error', resets), renderApp async (signs in via API),
  api/http.test.ts (refresh, queue, CSRF, errors).
FINDINGS: openapi-typescript peer TS ^5; MSW 3 onUnhandledFrame rename; refresh-failure
  detection by shape never matched; raw ZodError escaped; browser mock lost sessions on
  reload; hopeless refreshes without XSRF cookie; worker copied into dist; fetch abort
  instanceof DOMException fails across realms; prefetchQuery deprecated.
NEXT: Phase 11 – render/commit, portals, error boundaries, Suspense and use, transitions,
  useDeferredValue, useSyncExternalStore; project: widget error boundaries, Suspense
  skeletons, transition-based search, portal notification tray.
```
