# Phase 06 – Hooks Core: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 06 delivered. Next: Phase 07 – Forms and Validation.

REPO: react-enterprise-course/ (tags phase-01..06-end). peopledesk v0.6.0. 147 tests, 27 files.
NEW IN PHASE 06:
  public/mock-api/employees.json (equal to EMPLOYEES; a test enforces it).
  shared/api/fetchJson.ts – fetchJson(url, parse, init) (throws HttpError(status,url) on
    !ok, ResponseShapeError on non-JSON), userMessageFor(error). Explicit fields (no
    parameter properties: erasableSyntaxOnly).
  shared/hooks: useFetch(url, parse) -> {state: LoadState, reload} (teaching version:
    AbortController, request key url#attempt, loading derived, parse must be stable);
    useDebouncedValue(value, ms); useLocalStorage(key, fallback, isValid) (validated read,
    write effect, storage-event sync; module-level fallback/guard);
    useKeyboardShortcut(key, fn) (useEffectEvent; ignores form fields/modifiers).
  app/ConfigContext.ts (createContext<AppConfig|null>, useConfig via use(), throws if
    missing); App provides <ConfigContext value={config}>; app/AppFooter reads it.
  features/employees: model/employeesReducer.ts (EmployeesState {employees, notice};
    actions created{draft,id} | updated | deleted | markedExited; assertNever);
    hooks/useEmployeeStore.ts (useReducer + EmployeeMutations; ids in handler);
    model/parseEmployees.ts (runtime guard; Zod in P07); data/employeesApi.ts
    (employeesUrl(); DEV ?api=broken -> missing.json); sorting.isSortState;
    EmployeeDirectoryPage = useFetch → View (loading/error, onRetry) or
    LoadedEmployeeDirectory (store initialised from data, notice role=status).
  DirectoryToolbar: "/" focuses search; visible count immediate; sr-only debounced
    "N employees found" live region. View persists sort in localStorage
    ('peopledesk:directory-sort').
  test/mockFetch.ts (mockFetch(...responses), mockFetchNetworkError); setup clears
    localStorage. tsconfig.app.json resolveJsonModule.
FINDINGS: React 19.3 lint rule react-hooks/set-state-in-effect; Strict Mode dev = 2
  requests (first aborted), prod = 1.
NEXT: Phase 07 – React 19 Actions (useActionState, useFormStatus, useOptimistic),
  React Hook Form + Zod replacing hand-written editor/validators (parseEmployees → Zod),
  multi-step onboarding form; PeopleDesk complete.
```
