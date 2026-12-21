# Handoff – Phase 02

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 02 delivered. Next: Phase 03 – Props, Component Communication and First Tests.

REPO: react-enterprise-course/ (tags phase-01-end, phase-02-end). peopledesk v0.2.0.
NEW IN PHASE 02:
  features/employees/model/employee.ts – Employee (id, employeeCode, firstName, lastName,
    email, phone, department, designation, employmentType, dateOfJoining, managerId, status),
    unions Department | EmploymentType | EmployeeStatus, DEPARTMENT_LABELS,
    EMPLOYMENT_TYPE_LABELS.
  features/employees/model/selectors.ts – isNewJoiner(employee, asOf, days=90), countByStatus.
  features/employees/data/employees.mock.ts – EMPLOYEES (8, readonly), DATA_AS_OF '2026-12-21'.
  features/employees/components/ – StatusBadge (STATUS_STYLES lookup), EmployeeCard,
    EmployeeStats ({label,value,hint}[]), EmployeeTable (caption, scope=col, key=id).
  features/employees/EmployeeDirectoryPage.tsx – page: PageHeader(actions slot, disabled
    "Add employee"), stats, new joiners grid, table.
  shared/components/ – Avatar (initials, hashed colour, sizes sm|md|lg, aria-hidden),
    PageHeader (title, description?, actions?: ReactNode), icons.tsx (BaseIcon + 5 icons).
  shared/layout/ – AppShell (slots header, sidebar, children; main#main-content),
    AppHeader (appName, userName, userRole), Sidebar (NAV_ITEMS data, aria-current).
  shared/utils/format.ts – formatDate (en-IN), getInitials, fullName.
  app/App.tsx – skip link, EnvironmentBanner, AppShell, DevLab in dev, footer.
  dev/MonolithDirectory.tsx – "before extraction" lab tab. features/welcome removed.

NEXT PHASE HOOKS: Phase 03 extracts generic Button, Badge, Card, EmployeeRow; adds
Vitest + RTL; tests for format.ts, selectors.ts, loadConfig, components; row selection
callbacks to parent.
CONCEPTS TAUGHT: JSX rules, compiled output (automatic vs classic, key separate, jsx vs
jsxs), ReactNode vs ReactElement, naming/exports, no nested component definitions,
extraction heuristics, composition (children, slots, specialisation), configuration
explosion, presentational vs container, feature vs shared, Tailwind full class names.
```
