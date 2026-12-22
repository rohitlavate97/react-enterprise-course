import { useRef, useState } from 'react';
import { DirectoryToolbar } from '@/features/employees/components/DirectoryToolbar';
import { EmployeeCard } from '@/features/employees/components/EmployeeCard';
import { EmployeeEditor, type EditorMode } from '@/features/employees/components/EmployeeEditor';
import { EmployeeStats } from '@/features/employees/components/EmployeeStats';
import { EmployeeTable } from '@/features/employees/components/EmployeeTable';
import { EmployeeTableSkeleton } from '@/features/employees/components/EmployeeTableSkeleton';
import { OnboardingWizard } from '@/features/onboarding/OnboardingWizard';
import { toEmployeeDraft } from '@/features/onboarding/onboardingSchema';
import { SelectionBar } from '@/features/employees/components/SelectionBar';
import type { EmployeeDraft } from '@/features/employees/model/draft';
import type { Employee } from '@/features/employees/model/employee';
import {
  DEFAULT_FILTERS,
  filterEmployees,
  hasActiveFilters,
  type EmployeeFilters,
} from '@/features/employees/model/filtering';
import type { EmployeeMutations } from '@/features/employees/model/mutations';
import { countByStatus, isNewJoiner } from '@/features/employees/model/selectors';
import {
  DEFAULT_SORT,
  isSortState,
  nextSort,
  sortEmployees,
  type SortKey,
} from '@/features/employees/model/sorting';
import { Button } from '@/shared/components/Button';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { PageHeader } from '@/shared/components/PageHeader';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';
import type { LoadState } from '@/shared/types/loadState';
import { formatDate } from '@/shared/utils/format';

/** What the panel above the table shows: the editor or the onboarding wizard. */
type PanelMode = EditorMode | { kind: 'onboard' };

interface EmployeeDirectoryViewProps {
  state: LoadState<readonly Employee[]>;
  asOf: string;
  onRetry?: () => void;
  /** When omitted, the directory is read-only (no add, edit or bulk actions). */
  mutations?: EmployeeMutations;
}

/**
 * Renders the directory for every load state. It does not know where the
 * data comes from or how changes are stored: both arrive as props.
 */
export function EmployeeDirectoryView({
  state,
  asOf,
  onRetry,
  mutations,
}: EmployeeDirectoryViewProps) {
  // Hooks first, before any early return (Rules of Hooks, Phase 06).
  const [editing, setEditing] = useState<PanelMode | null>(null);

  const employees = state.status === 'success' ? state.data : [];
  // Derived guard: if the employee being edited no longer exists (deleted),
  // treat the editor as closed. No effect needed to "sync" the two.
  const editorMode =
    editing?.kind === 'edit' && !employees.some((e) => e.id === editing.employee.id)
      ? null
      : editing;

  // Derived: e-mails of everyone except the employee being edited.
  const takenEmails = new Set(
    employees
      .filter((employee) => editorMode?.kind !== 'edit' || employee.id !== editorMode.employee.id)
      .map((employee) => employee.email.toLowerCase()),
  );

  function handleSave(draft: EmployeeDraft) {
    if (!mutations || !editorMode) return;
    if (editorMode.kind !== 'edit') {
      mutations.onCreate(draft);
    } else {
      mutations.onUpdate(editorMode.employee.id, draft);
    }
    setEditing(null);
  }

  const header = (
    <PageHeader
      title="Employees"
      description={`Directory as of ${formatDate(asOf)}`}
      actions={
        mutations && (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              disabled={state.status !== 'success'}
              onClick={() => {
                setEditing({ kind: 'onboard' });
              }}
            >
              Onboard new hire
            </Button>
            <Button
              disabled={state.status !== 'success'}
              onClick={() => {
                setEditing({ kind: 'add' });
              }}
            >
              Add employee
            </Button>
          </div>
        )
      }
    />
  );

  const closePanel = () => {
    setEditing(null);
  };

  const editor =
    mutations &&
    editorMode &&
    (editorMode.kind === 'onboard' ? (
      <OnboardingWizard
        today={asOf}
        takenEmails={takenEmails}
        onComplete={(data) => {
          // Documents and contacts would go to their own services (Phase 10).
          handleSave(toEmployeeDraft(data));
        }}
        onCancel={closePanel}
      />
    ) : (
      <EmployeeEditor
        // A new key per target: switching from Asha to Rahul starts a fresh draft (Phase 04).
        key={editorMode.kind === 'edit' ? editorMode.employee.id : 'new'}
        mode={editorMode}
        today={asOf}
        takenEmails={takenEmails}
        onSave={handleSave}
        onCancel={closePanel}
      />
    ));

  if (state.status === 'loading') {
    return (
      <div className="space-y-8">
        {header}
        <EmployeeTableSkeleton />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="space-y-8">
        {header}
        <ErrorState title="Could not load employees" message={state.message} onRetry={onRetry} />
      </div>
    );
  }

  if (state.data.length === 0) {
    return (
      <div className="space-y-8">
        {header}
        {editor ?? (
          <EmptyState
            title="No employees yet"
            description="Add your first employee to start building the directory."
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {header}
      {editor}
      <DirectoryContent
        employees={state.data}
        asOf={asOf}
        mutations={mutations}
        onEdit={
          mutations &&
          ((employee: Employee) => {
            setEditing({ kind: 'edit', employee });
          })
        }
      />
    </div>
  );
}

interface DirectoryContentProps {
  employees: readonly Employee[];
  asOf: string;
  mutations: EmployeeMutations | undefined;
  onEdit: ((employee: Employee) => void) | undefined;
}

const SORT_STORAGE_KEY = 'peopledesk:directory-sort';

/** The success state. Owns filters, sort and selection for the table. */
function DirectoryContent({ employees, asOf, mutations, onEdit }: DirectoryContentProps) {
  const [filters, setFilters] = useState<EmployeeFilters>(DEFAULT_FILTERS);
  // A user preference: remembered across visits and kept in sync across tabs.
  const [sort, setSort] = useLocalStorage(SORT_STORAGE_KEY, DEFAULT_SORT, isSortState);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());
  const selectAllRef = useRef<HTMLInputElement>(null);

  // Derived during render, never stored: always consistent with the inputs.
  const visibleEmployees = sortEmployees(filterEmployees(employees, filters), sort);
  const counts = countByStatus(employees);
  const newJoiners = employees.filter((employee) => isNewJoiner(employee, asOf));
  const filtersActive = hasActiveFilters(filters);

  const stats = [
    { label: 'Headcount', value: counts.ACTIVE + counts.ON_LEAVE, hint: 'Active + on leave' },
    { label: 'Active', value: counts.ACTIVE, hint: 'Working today' },
    { label: 'On leave', value: counts.ON_LEAVE, hint: 'Approved leave' },
    { label: 'New joiners', value: newJoiners.length, hint: 'Last 90 days' },
  ];

  function handleFiltersChange(next: EmployeeFilters) {
    setFilters(next);
    // Changing filters clears the selection, so a bulk action can never apply
    // to rows the user can no longer see. Done in the handler, not an effect.
    setSelectedIds(new Set());
  }

  function handleClearFilters() {
    handleFiltersChange(DEFAULT_FILTERS);
  }

  function handleSort(key: SortKey) {
    setSort((current) => nextSort(current, key));
  }

  function handleToggleSelect(employeeId: string) {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(employeeId)) {
        next.delete(employeeId);
      } else {
        next.add(employeeId);
      }
      return next;
    });
  }

  function handleToggleSelectAll(selectAll: boolean) {
    setSelectedIds(
      selectAll ? new Set(visibleEmployees.map((employee) => employee.id)) : new Set(),
    );
  }

  function handleClearSelection() {
    setSelectedIds(new Set());
    selectAllRef.current?.focus();
  }

  function handleMarkExited() {
    mutations?.onMarkExited([...selectedIds]);
    setSelectedIds(new Set());
  }

  function handleDelete() {
    mutations?.onDelete([...selectedIds]);
    setSelectedIds(new Set());
  }

  return (
    <>
      <EmployeeStats stats={stats} />

      <section aria-labelledby="new-joiners-heading">
        <h2 id="new-joiners-heading" className="mb-3 text-lg font-semibold text-slate-900">
          New joiners
        </h2>
        {newJoiners.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {newJoiners.map((employee) => (
              <EmployeeCard key={employee.id} employee={employee} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Nobody has joined in the last 90 days.</p>
        )}
      </section>

      <section aria-labelledby="all-employees-heading" className="space-y-3">
        <h2 id="all-employees-heading" className="text-lg font-semibold text-slate-900">
          All employees <span className="font-normal text-slate-500">({employees.length})</span>
        </h2>

        <DirectoryToolbar
          filters={filters}
          onFiltersChange={handleFiltersChange}
          resultCount={visibleEmployees.length}
          totalCount={employees.length}
          canClear={filtersActive}
          onClear={handleClearFilters}
        />

        <SelectionBar
          selectedCount={selectedIds.size}
          onClearSelection={handleClearSelection}
          onMarkExited={mutations && handleMarkExited}
          onDelete={mutations && handleDelete}
        />

        {visibleEmployees.length > 0 ? (
          <EmployeeTable
            employees={visibleEmployees}
            caption="All employees"
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
            selectAllRef={selectAllRef}
            sort={sort}
            onSort={handleSort}
            onEdit={onEdit}
          />
        ) : (
          <EmptyState
            title="No matching employees"
            description="No employees match your search and filters."
            action={
              <Button variant="secondary" onClick={handleClearFilters}>
                Clear filters
              </Button>
            }
          />
        )}
      </section>
    </>
  );
}
