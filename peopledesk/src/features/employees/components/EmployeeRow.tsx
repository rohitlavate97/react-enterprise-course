import { EmployeeIdentity } from '@/features/employees/components/EmployeeIdentity';
import { StatusBadge } from '@/features/employees/components/StatusBadge';
import {
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  type Employee,
} from '@/features/employees/model/employee';
import { Button } from '@/shared/components/Button';
import { formatDate, fullName } from '@/shared/utils/format';

export interface EmployeeRowProps {
  employee: Employee;
  isSelected: boolean;
  /** Called with the employee's id when the row's checkbox is toggled. */
  onToggleSelect: (employeeId: string) => void;
  /** When provided, an Edit button is shown in an actions column. */
  onEdit?: (employee: Employee) => void;
}

export function EmployeeRow({ employee, isSelected, onToggleSelect, onEdit }: EmployeeRowProps) {
  return (
    <tr className={isSelected ? 'bg-brand-50' : 'hover:bg-slate-50'}>
      <td className="w-10 px-4 py-3">
        <input
          type="checkbox"
          className="size-4 accent-brand-600"
          checked={isSelected}
          onChange={() => {
            onToggleSelect(employee.id);
          }}
          aria-label={`Select ${fullName(employee)}`}
        />
      </td>
      <td className="px-4 py-3">
        <EmployeeIdentity employee={employee} subtitle={employee.email} />
      </td>
      <td className="px-4 py-3 font-mono text-xs text-slate-700">{employee.employeeCode}</td>
      <td className="px-4 py-3 text-slate-700">{DEPARTMENT_LABELS[employee.department]}</td>
      <td className="px-4 py-3 text-slate-700">{employee.designation}</td>
      <td className="px-4 py-3 text-slate-700">
        {EMPLOYMENT_TYPE_LABELS[employee.employmentType]}
      </td>
      <td className="px-4 py-3 whitespace-nowrap text-slate-700">
        <time dateTime={employee.dateOfJoining}>{formatDate(employee.dateOfJoining)}</time>
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={employee.status} />
      </td>
      {onEdit && (
        <td className="px-4 py-3 text-right">
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit ${fullName(employee)}`}
            onClick={() => {
              onEdit(employee);
            }}
          >
            Edit
          </Button>
        </td>
      )}
    </tr>
  );
}
