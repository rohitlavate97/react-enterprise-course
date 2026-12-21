import { StatusBadge } from '@/features/employees/components/StatusBadge';
import { DEPARTMENT_LABELS, type Employee } from '@/features/employees/model/employee';
import { Avatar } from '@/shared/components/Avatar';
import { formatDate, fullName } from '@/shared/utils/format';

interface EmployeeCardProps {
  employee: Employee;
}

/** Presentational: receives an employee, renders it. No data fetching, no state. */
export function EmployeeCard({ employee }: EmployeeCardProps) {
  const name = fullName(employee);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <Avatar name={name} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate font-semibold text-slate-900">{name}</h3>
            <StatusBadge status={employee.status} />
          </div>
          <p className="text-sm text-slate-600">{employee.designation}</p>
          <p className="text-xs text-slate-500">{DEPARTMENT_LABELS[employee.department]}</p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-slate-500">Joined</dt>
        <dd className="text-slate-900">
          <time dateTime={employee.dateOfJoining}>{formatDate(employee.dateOfJoining)}</time>
        </dd>
        <dt className="text-slate-500">E-mail</dt>
        <dd className="truncate">
          <a className="text-brand-700 hover:underline" href={`mailto:${employee.email}`}>
            {employee.email}
          </a>
        </dd>
        <dt className="text-slate-500">Phone</dt>
        <dd>
          <a
            className="text-brand-700 hover:underline"
            href={`tel:${employee.phone.replace(/\s/g, '')}`}
          >
            {employee.phone}
          </a>
        </dd>
      </dl>
    </article>
  );
}
