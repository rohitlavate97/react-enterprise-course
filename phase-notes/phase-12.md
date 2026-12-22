# Phase 12 – Global State Management: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 12 delivered. OpsConsole COMPLETE (v1.0.0). Next: Phase 13 – Advanced
  TypeScript with React.

REPO: tags phase-01..12-end. opsconsole v1.0.0: 137 tests, 27 files. peopledesk unchanged.
ADDED: zustand 5.1.1, @reduxjs/toolkit 2.16.0, react-redux 9.3.2. Bundle 169.4 → 189.7 kB
  gzip (605 kB min); Zustand 1.4 kB, RTK+react-redux 16.1 kB gzip (measured).
CONTRACT: + GET /notifications (ServerNotification[]), POST /users/invitations
  (InvitationRequest {invitees[1..10]{email,fullName}, role, message?} → {invited}; 403, 422
  field paths invitees[i].email|fullName).
ZUSTAND: shared/preferences/preferencesStore (density comfortable|compact, persist
  'opsconsole:preferences' v1 partialize, syncPreferencesAcrossTabs via storage event);
  features/auth/authStore {user, status unknown|signedIn|signedOut} (not persisted);
  session.ts uses it (getCurrentUser, forgetLocalSession, signOut → announceSignOut).
  authChannel: BroadcastChannel 'opsconsole:auth', validated {type:'signed-out'}.
REDUX: app/store createAppStore({queryClient}) (thunk extra, listener: inbox item → toast,
  devTools DEV only); app/hooks (useAppDispatch/Selector/Store, createAppAsyncThunk);
  app/sessionActions sessionEnded. features/notifications/notificationsSlice (entity
  adapter newest first, fetchNotifications with signal/rejectValue/condition, received
  with prepare, read, allRead, merge keeps local reads, selectUnreadCount memoised) +
  NotificationBell (header disclosure, aria-disabled mark-all, Escape returns focus).
  features/invitations: validation (keys, client checks, mapServerFieldErrors),
  inviteWizardSlice (steps people|access|review|done, guarded stepChanged, sendInvitations
  thunk invalidates users+audit via extra.queryClient and adds inbox item), InviteUsersPage
  (/users/invite, users:write loader check, focus step heading, draft kept, Discard).
WIRING: app/sessionEvents wireSessionEvents({router, queryClient, store}): auth store
  user→null ⇒ dispatch(sessionEnded) + queryClient.clear(); expiry ⇒ /login?expired=1;
  other tab ⇒ forget + /login?signedOut=elsewhere. Used by main.tsx and renderApp.
FIXES: http.ts refresh only for requests that carried a token; mocks/auth refresh table in
  localStorage, read per operation; useMediaQuery stable subscribe; Phase 10 test waits for
  inbox before expiring.
FINDINGS: per-tab mock server; token-less 401 misreported as expiry; cross-tab test must
  revoke server-side; inbox request changed old test timing; condition needed under Strict
  Mode; disabled focused button drops focus (Chrome); lint vs void/unbound adapter methods;
  Zustand 5 object selector loops without useShallow; nested Profiler missed context
  renders; library sizes measured.
NEXT: Phase 13 – typing patterns (generic, polymorphic components, typed hooks/context,
  discriminated unions for UI and API states, utility types, end-to-end API typing,
  strict-mode pitfalls, TypeScript 7 outlook), applied across both projects.
```
