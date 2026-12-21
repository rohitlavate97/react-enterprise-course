import { EmployeeDirectoryView } from '@/features/employees/components/EmployeeDirectoryView';
import { DATA_AS_OF, EMPLOYEES } from '@/features/employees/data/employees.mock';

/**
 * The page decides WHERE the data comes from. Today: static data, always
 * loaded. Phase 06 swaps in a mock API (with real loading and error states)
 * without touching EmployeeDirectoryView.
 */
export function EmployeeDirectoryPage() {
  return <EmployeeDirectoryView state={{ status: 'success', data: EMPLOYEES }} asOf={DATA_AS_OF} />;
}
