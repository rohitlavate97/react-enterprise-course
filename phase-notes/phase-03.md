# Handoff – Phase 03

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 03 delivered. Next: Phase 04 – Conditional Rendering and Lists.

REPO: react-enterprise-course/ (tags phase-01..03-end). peopledesk v0.3.0.
TESTING: Vitest 5.1 (config in vite.config.ts via defineConfig from 'vitest/config':
  jsdom, setupFiles src/test/setup.ts, include src/**/*.test.{ts,tsx}, restoreMocks,
  v8 coverage excluding tests/test/dev/main.tsx), RTL 16.3, user-event 14.6,
  jest-dom 8 (needs Vitest 5). Scripts: test (watch), test:run, coverage;
  check = typecheck + lint + format:check + test:run. 46 tests, 8 files, ~84% statements.
  src/test/factories.ts buildEmployee(overrides).
NEW/CHANGED COMPONENTS:
  shared/components/Button (extends ComponentPropsWithRef<'button'>; variant
    primary|secondary|danger|ghost; size sm|md; isLoading -> disabled + aria-busy;
    default type="button"; ref via rest), Badge (tone neutral|success|warning|danger|info),
    Card (title?, actions?, footer?, element article|section|div, children;
    aria-labelledby -> title via useId).
  shared/utils/refs.ts assignRef(ref, value).
  features/employees/components: StatusBadge -> Badge specialisation; EmployeeIdentity
    (from P02 I1); EmployeeCard built on Card; EmployeeRow (employee, isSelected,
    onToggleSelect(id); checkbox "Select <name>"); EmployeeTable (selectedIds:
    ReadonlySet, onToggleSelect, onToggleSelectAll(bool), selectAllRef; indeterminate via
    callback ref); SelectionBar (selectedCount, onClearSelection; aria-live; Export disabled).
  EmployeeDirectoryPage owns selectedIds (useState Set, immutable updates) and
    selectAllRef (useRef); Clear selection returns focus to select-all.
NOTES: Card links element to its title via useId + aria-labelledby (useId previewed;
  home Phase 11). Tests use getByRole first; data-testid only as a last resort.
```
