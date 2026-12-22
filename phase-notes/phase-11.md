# Phase 11 – Advanced React Concepts: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 11 delivered. Next: Phase 12 – Global State Management (12a, 12b).

REPO: tags phase-01..11-end. opsconsole v0.4.0: 108 tests, 20 files. peopledesk unchanged.
  Bundle 167 → 169.4 kB gzip (544 kB min). package-lock synced (was 0.2.0).
ERRORS: shared/ui/ErrorBoundary (class: fallback({error, reset}), onError, onReset,
  resetKeys, hasError flag). shared/ui/WidgetBoundary (QueryErrorResetBoundary →
  ErrorBoundary → Suspense; skeleton prop; ApiError message + traceId; Try again).
  app/reportError(severity, error, info); main.tsx createRoot onCaughtError/
  onUncaughtError/onRecoverableError. Loader errors do NOT reach onCaughtError.
SUSPENSE: overviewLoader starts usersQuery/auditQuery without awaiting (.catch noop),
  returns permissions; OverviewPage sibling WidgetBoundary (StatsSkeleton 90 px cards;
  WidgetSkeleton heading + h-5 rows); heights match content [90,146].
CONCURRENCY: mocks/data.ts +1,200 generated audit events (1,203 total). features/audit:
  AuditPage (useId label, query urgent + useDeferredValue, kind via useTransition,
  dim + aria-busy when stale), AuditResults (memo, useMemo filter, MAX_ROWS 200,
  <mark> highlight), auditSearch (filterAuditEvents, highlightParts).
STORES: shared/notifications/notificationStore (notify/dismiss/clearNotifications,
  immutable snapshots, timers in store, MAX 4, errors persist, useNotifications via
  useSyncExternalStore); NotificationTray (portal into body + popover="manual",
  re-shown on new id, live region always rendered, errors role=alert).
  shared/hooks/useOnlineStatus → offline banner in RootLayout. Status mutation:
  hook-level onSuccess → notify; inline status <p> removed.
STRICT MODE: RootLayout focus effect compares last path (was first-run flag, bug);
  renderApp wraps <StrictMode>. test/popoverPolyfill.ts; setup clears notifications.
STORIES: WidgetBoundary (Loading, FailedThenRetried) in portable story tests.
FINDINGS: Strict Mode focus bug; portal toast under modal backdrop; popover inert and
  absent from AX tree while modal open; jsdom hides [popover]; retry needs query reset;
  impure story render masked by React's retry; skeleton height mismatch; deferred
  search ~halves INP under 6x throttle, fewer rows halves again; use() needs awaited
  act in RTL; useMediaQuery inline subscribe resubscribes every render (exercise I2,
  not yet fixed in app).
NEXT: Phase 12 – local vs global vs server state; Context + useReducer; Zustand (UI
  preferences, auth session), persistence, cross-tab sync; Redux Toolkit (notification
  centre, multi-step admin workflow), RTK Query vs TanStack Query. OpsConsole complete.
```
