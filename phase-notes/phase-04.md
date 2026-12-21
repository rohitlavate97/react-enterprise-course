# Handoff – Phase 04

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 04 delivered. Next: Phase 05 – State and Events.

REPO: react-enterprise-course/ (tags phase-01..04-end). peopledesk v0.4.0. 84 tests, 12 files.
NEW IN PHASE 04:
  shared/types/loadState.ts – LoadState<T> = loading | error{message} | success{data}.
  shared/components/EmptyState (title, description, action?), ErrorState (title?, message,
    onRetry?; role=alert).
  features/employees/model/filtering.ts – EmployeeFilters {query, department|'ALL',
    status|'ALL'}, DEFAULT_FILTERS, normalise (NFD + \p{Diacritic}), matchesQuery
    (name/email/code/designation), filterEmployees, hasActiveFilters.
  features/employees/model/sorting.ts – SortKey name|department|dateOfJoining|status,
    SortState, DEFAULT_SORT name asc, Intl.Collator en-IN base, STATUS_ORDER, COMPARATORS
    Record, sortEmployees (toSorted; tie-break name then id), nextSort.
  components: DirectoryToolbar (controlled search/department/status selects with type
    guards, live "Showing N of M", Clear filters), SortableHeader (th aria-sort + button),
    EmployeeTable (COLUMNS data; sort, onSort props), EmployeeTableSkeleton (role=status),
    EmployeeDirectoryView (state: LoadState, asOf, onRetry?; early returns; inner
    DirectoryContent owns filters, sort, selection; filters change clears selection in
    handler; select-all = visible rows).
  EmployeeDirectoryPage – thin container passing {status:'success', data: EMPLOYEES}.
  dev: KeysLab (+ test proving index-key bug), LoadStateLab (view in all states).
NEXT PHASE HOOKS: Phase 05 teaches useState/batching/immutability properly; enables "Add
  employee" (local add/edit/delete) and bulk actions; derived state formalised.
```
