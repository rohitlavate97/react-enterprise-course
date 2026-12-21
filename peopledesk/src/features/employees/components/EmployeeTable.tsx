import type { Ref } from 'react';
import { EmployeeRow } from '@/features/employees/components/EmployeeRow';
import type { Employee } from '@/features/employees/model/employee';
import { assignRef } from '@/shared/utils/refs';

interface EmployeeTableProps {
  employees: readonly Employee[];
  caption: string;
  selectedIds: ReadonlySet<string>;
  onToggleSelect: (employeeId: string) => void;
  /** true = select every visible employee, false = clear the selection */
  onToggleSelectAll: (selectAll: boolean) => void;
  /** Lets the parent move keyboard focus to the "select all" checkbox. */
  selectAllRef?: Ref<HTMLInputElement>;
}

const HEADERS = ['Employee', 'Code', 'Department', 'Designation', 'Type', 'Joined', 'Status'];

export function EmployeeTable({
  employees,
  caption,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  selectAllRef,
}: EmployeeTableProps) {
  const selectedCount = employees.filter((employee) => selectedIds.has(employee.id)).length;
  const allSelected = employees.length > 0 && selectedCount === employees.length;
  const someSelected = selectedCount > 0 && !allSelected;

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className="w-10 px-4 py-3">
              <input
                type="checkbox"
                className="size-4 accent-brand-600"
                checked={allSelected}
                onChange={(event) => {
                  onToggleSelectAll(event.target.checked);
                }}
                aria-label="Select all employees"
                // `indeterminate` is a DOM property with no HTML attribute,
                // so it is set through a callback ref, which also forwards
                // the node to the parent's ref.
                ref={(input) => {
                  if (input) {
                    input.indeterminate = someSelected;
                  }
                  assignRef(selectAllRef, input);
                }}
              />
            </th>
            {HEADERS.map((header) => (
              <th
                key={header}
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {employees.map((employee) => (
            <EmployeeRow
              key={employee.id}
              employee={employee}
              isSelected={selectedIds.has(employee.id)}
              onToggleSelect={onToggleSelect}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
