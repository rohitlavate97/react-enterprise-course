import { useRef, useState } from 'react';
import { DirectoryToolbar } from '@/features/employees/components/DirectoryToolbar';
import { EmployeeCard } from '@/features/employees/components/EmployeeCard';
import { EmployeeStats } from '@/features/employees/components/EmployeeStats';
import { EmployeeTable } from '@/features/employees/components/EmployeeTable';
import { EmployeeTableSkeleton } from '@/features/employees/components/EmployeeTableSkeleton';
import { SelectionBar } from '@/features/employees/components/SelectionBar';
import type { Employee } from '@/features/employees/model/employee';
import {
  DEFAULT_FILTERS,
  filterEmployees,
  hasActiveFilters,
  type EmployeeFilters,
} from '@/features/employees/model/filtering';
import { countByStatus, isNewJoiner } from '@/features/employees/model/selectors';
import {
  DEFAULT_SORT,
  nextSort,
  sortEmployees,
  type SortKey,
  type SortState,
} from '@/features/employees/model/sorting';
import { Button } from '@/shared/components/Button';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { PageHeader } from '@/shared/components/PageHeader';
import type { LoadState } from '@/shared/types/loadState';
import { formatDate } from '@/shared/utils/format';

interface EmployeeDirectoryViewProps {
  state: LoadState<readonly Employee[]>;
  asOf: string;
  onRetry?: () => void;
}

/**
 * Renders the directory for every load state. It does not know where the
 * data comes from: the page passes static data today, a mock API in Phase 06,
 * TanStack Query in Phase 10, and this component does not change.
 */
export function EmployeeDirectoryView({ state, asOf, onRetry }: EmployeeDirectoryViewProps) {
  const header = (
    <PageHeader
      title="Employees"
      description={`Directory as of ${formatDate(asOf)}`}
      actions={
        <Button disabled title="Available from Phase 05">
          Add employee
        </Button>
      }
    />
  );

  // Early returns: one branch per state keeps each case simple to read.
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
        <EmptyState
          title="No employees yet"
          description="Add your first employee to start building the directory."
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {header}
      <DirectoryContent employees={state.data} asOf={asOf} />
    </div>
  );
}

interface DirectoryContentProps {
  employees: readonly Employee[];
  asOf: string;
}

/** The success state. Owns filters, sort and selection for the table. */
function DirectoryContent({ employees, asOf }: DirectoryContentProps) {
  const [filters, setFilters] = useState<EmployeeFilters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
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
    // Business rule: changing filters clears the selection, so a bulk action
    // can never apply to rows the user can no longer see. Done here, in the
    // event handler, not in an effect that watches `filters`.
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

        <SelectionBar selectedCount={selectedIds.size} onClearSelection={handleClearSelection} />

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
