import { StatusBadge } from '@/features/employees/components/StatusBadge';
import {
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  type Employee,
} from '@/features/employees/model/employee';
import { Avatar } from '@/shared/components/Avatar';
import { formatDate, fullName } from '@/shared/utils/format';

interface EmployeeTableProps {
  employees: readonly Employee[];
  caption: string;
}

const HEADERS = ['Employee', 'Code', 'Department', 'Designation', 'Type', 'Joined', 'Status'];

export function EmployeeTable({ employees, caption }: EmployeeTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        {/* The caption names the table for screen readers; visually hidden. */}
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50">
          <tr>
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
          {/* `key` tells React which row is which across renders (Phase 04). */}
          {employees.map((employee) => {
            const name = fullName(employee);
            return (
              <tr key={employee.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={name} size="sm" />
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{name}</p>
                      <p className="truncate text-xs text-slate-500">{employee.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-700">
                  {employee.employeeCode}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {DEPARTMENT_LABELS[employee.department]}
                </td>
                <td className="px-4 py-3 text-slate-700">{employee.designation}</td>
                <td className="px-4 py-3 text-slate-700">
                  {EMPLOYMENT_TYPE_LABELS[employee.employmentType]}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                  <time dateTime={employee.dateOfJoining}>
                    {formatDate(employee.dateOfJoining)}
                  </time>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={employee.status} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
