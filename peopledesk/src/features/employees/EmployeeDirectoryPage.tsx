import { useRef, useState } from 'react';
import { EmployeeCard } from '@/features/employees/components/EmployeeCard';
import { EmployeeStats } from '@/features/employees/components/EmployeeStats';
import { EmployeeTable } from '@/features/employees/components/EmployeeTable';
import { SelectionBar } from '@/features/employees/components/SelectionBar';
import { DATA_AS_OF, EMPLOYEES } from '@/features/employees/data/employees.mock';
import { countByStatus, isNewJoiner } from '@/features/employees/model/selectors';
import { Button } from '@/shared/components/Button';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatDate } from '@/shared/utils/format';

/**
 * Page component. Owns the selection state and passes it down as props;
 * children report changes back up through callback props.
 */
export function EmployeeDirectoryPage() {
  // useState is covered properly in Phase 05; here it simply holds "which rows are ticked".
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());
  // useRef is covered in Phase 06; here it holds the "select all" checkbox DOM node.
  const selectAllRef = useRef<HTMLInputElement>(null);

  const counts = countByStatus(EMPLOYEES);
  const newJoiners = EMPLOYEES.filter((employee) => isNewJoiner(employee, DATA_AS_OF));

  const stats = [
    { label: 'Headcount', value: counts.ACTIVE + counts.ON_LEAVE, hint: 'Active + on leave' },
    { label: 'Active', value: counts.ACTIVE, hint: 'Working today' },
    { label: 'On leave', value: counts.ON_LEAVE, hint: 'Approved leave' },
    { label: 'New joiners', value: newJoiners.length, hint: 'Last 90 days' },
  ];

  function handleToggleSelect(employeeId: string) {
    setSelectedIds((previous) => {
      const next = new Set(previous); // never mutate state: copy, change, replace
      if (next.has(employeeId)) {
        next.delete(employeeId);
      } else {
        next.add(employeeId);
      }
      return next;
    });
  }

  function handleToggleSelectAll(selectAll: boolean) {
    setSelectedIds(selectAll ? new Set(EMPLOYEES.map((employee) => employee.id)) : new Set());
  }

  function handleClearSelection() {
    setSelectedIds(new Set());
    // The bar (and its button) disappears, so move focus somewhere sensible.
    selectAllRef.current?.focus();
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Employees"
        description={`Directory as of ${formatDate(DATA_AS_OF)}`}
        actions={
          <Button disabled title="Available from Phase 05">
            Add employee
          </Button>
        }
      />

      <EmployeeStats stats={stats} />

      <section aria-labelledby="new-joiners-heading">
        <h2 id="new-joiners-heading" className="mb-3 text-lg font-semibold text-slate-900">
          New joiners
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {newJoiners.map((employee) => (
            <EmployeeCard key={employee.id} employee={employee} />
          ))}
        </div>
      </section>

      <section aria-labelledby="all-employees-heading" className="space-y-3">
        <h2 id="all-employees-heading" className="text-lg font-semibold text-slate-900">
          All employees <span className="font-normal text-slate-500">({EMPLOYEES.length})</span>
        </h2>
        <SelectionBar selectedCount={selectedIds.size} onClearSelection={handleClearSelection} />
        <EmployeeTable
          employees={EMPLOYEES}
          caption="All employees"
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          selectAllRef={selectAllRef}
        />
      </section>
    </div>
  );
}
