import { EmployeeCard } from '@/features/employees/components/EmployeeCard';
import { EmployeeStats } from '@/features/employees/components/EmployeeStats';
import { EmployeeTable } from '@/features/employees/components/EmployeeTable';
import { DATA_AS_OF, EMPLOYEES } from '@/features/employees/data/employees.mock';
import { countByStatus, isNewJoiner } from '@/features/employees/model/selectors';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatDate } from '@/shared/utils/format';

/**
 * Page component for the employee directory.
 *
 * It decides *which* data is shown (all employees, new joiners, counts) and
 * composes presentational components that decide *how* it looks.
 */
export function EmployeeDirectoryPage() {
  const counts = countByStatus(EMPLOYEES);
  const newJoiners = EMPLOYEES.filter((employee) => isNewJoiner(employee, DATA_AS_OF));

  const stats = [
    { label: 'Headcount', value: counts.ACTIVE + counts.ON_LEAVE, hint: 'Active + on leave' },
    { label: 'Active', value: counts.ACTIVE, hint: 'Working today' },
    { label: 'On leave', value: counts.ON_LEAVE, hint: 'Approved leave' },
    { label: 'New joiners', value: newJoiners.length, hint: 'Last 90 days' },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Employees"
        description={`Directory as of ${formatDate(DATA_AS_OF)}`}
        actions={
          <button
            type="button"
            disabled
            title="Available from Phase 05"
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add employee
          </button>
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

      <section aria-labelledby="all-employees-heading">
        <h2 id="all-employees-heading" className="mb-3 text-lg font-semibold text-slate-900">
          All employees <span className="font-normal text-slate-500">({EMPLOYEES.length})</span>
        </h2>
        <EmployeeTable employees={EMPLOYEES} caption="All employees" />
      </section>
    </div>
  );
}
