import { EmployeeDirectoryView } from '@/features/employees/components/EmployeeDirectoryView';
import { DATA_AS_OF } from '@/features/employees/data/employees.mock';
import { employeesUrl } from '@/features/employees/data/employeesApi';
import { useEmployeeStore } from '@/features/employees/hooks/useEmployeeStore';
import type { Employee } from '@/features/employees/model/employee';
import { parseEmployees } from '@/features/employees/model/parseEmployees';
import { useFetch } from '@/shared/hooks/useFetch';

/**
 * Loads employees from the mock API, then hands them to a local store.
 * Loading and error states come from useFetch; once loaded, edits live in a
 * reducer until Phase 10 sends them to a real API.
 */
export function EmployeeDirectoryPage() {
  const { state, reload } = useFetch(employeesUrl(), parseEmployees);

  if (state.status !== 'success') {
    return <EmployeeDirectoryView state={state} asOf={DATA_AS_OF} onRetry={reload} />;
  }
  // Mounted only once data exists, so its reducer can be initialised from it
  // directly: no effect needed to copy fetched data into state.
  return <LoadedEmployeeDirectory initialEmployees={state.data} />;
}

function LoadedEmployeeDirectory({ initialEmployees }: { initialEmployees: readonly Employee[] }) {
  const { state, mutations } = useEmployeeStore(initialEmployees);

  return (
    <div className="space-y-4">
      {/* Always mounted so screen readers announce each new notice. */}
      <div role="status" aria-live="polite">
        {state.notice !== null && (
          <p className="rounded-md bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
            {state.notice}
          </p>
        )}
      </div>
      <EmployeeDirectoryView
        state={{ status: 'success', data: state.employees }}
        asOf={DATA_AS_OF}
        mutations={mutations}
      />
    </div>
  );
}
