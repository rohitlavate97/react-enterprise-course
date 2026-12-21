import { useState } from 'react';
import { EmployeeDirectoryView } from '@/features/employees/components/EmployeeDirectoryView';
import { DATA_AS_OF, EMPLOYEES } from '@/features/employees/data/employees.mock';
import { applyDraft, createEmployee } from '@/features/employees/model/draft';
import type { Employee } from '@/features/employees/model/employee';
import type { EmployeeMutations } from '@/features/employees/model/mutations';
import { fullName } from '@/shared/utils/format';

const plural = (count: number) => `${count} ${count === 1 ? 'employee' : 'employees'}`;

/**
 * Owns the employee list (lifted state) and every change to it. All updates
 * are immutable: each one produces a NEW array, so React sees the change and
 * every derived value (stats, new joiners, filtered rows) updates with it.
 */
export function EmployeeDirectoryPage() {
  const [employees, setEmployees] = useState<readonly Employee[]>(EMPLOYEES);
  const [notice, setNotice] = useState<string | null>(null);

  const mutations: EmployeeMutations = {
    onCreate(draft) {
      // IDs are generated in event handlers, never during render (purity).
      const employee = createEmployee(draft, employees, crypto.randomUUID());
      setEmployees((previous) => [...previous, employee]);
      setNotice(`Added ${fullName(employee)} (${employee.employeeCode}).`);
    },
    onUpdate(employeeId, draft) {
      setEmployees((previous) =>
        previous.map((employee) =>
          employee.id === employeeId ? applyDraft(employee, draft) : employee,
        ),
      );
      setNotice(`Saved changes to ${fullName(draft)}.`);
    },
    onDelete(employeeIds) {
      const ids = new Set(employeeIds);
      setEmployees((previous) => previous.filter((employee) => !ids.has(employee.id)));
      setNotice(`Deleted ${plural(ids.size)}.`);
    },
    onMarkExited(employeeIds) {
      const ids = new Set(employeeIds);
      setEmployees((previous) =>
        previous.map((employee) =>
          ids.has(employee.id) ? { ...employee, status: 'EXITED' } : employee,
        ),
      );
      setNotice(`Marked ${plural(ids.size)} as exited.`);
    },
  };

  return (
    <div className="space-y-4">
      {/* Always mounted so screen readers announce each new notice. */}
      <div role="status" aria-live="polite">
        {notice !== null && (
          <p className="rounded-md bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{notice}</p>
        )}
      </div>
      <EmployeeDirectoryView
        state={{ status: 'success', data: employees }}
        asOf={DATA_AS_OF}
        mutations={mutations}
      />
    </div>
  );
}
