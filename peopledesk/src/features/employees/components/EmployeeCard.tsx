import { EmployeeIdentity } from '@/features/employees/components/EmployeeIdentity';
import { StatusBadge } from '@/features/employees/components/StatusBadge';
import { DEPARTMENT_LABELS, type Employee } from '@/features/employees/model/employee';
import { Card } from '@/shared/components/Card';
import { formatDate } from '@/shared/utils/format';

interface EmployeeCardProps {
  employee: Employee;
}

/** Presentational: receives an employee, renders it. No data fetching, no state. */
export function EmployeeCard({ employee }: EmployeeCardProps) {
  return (
    <Card
      element="article"
      footer={
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-slate-500">E-mail</dt>
          <dd className="truncate">
            <a className="text-brand-700 hover:underline" href={`mailto:${employee.email}`}>
              {employee.email}
            </a>
          </dd>
          <dt className="text-slate-500">Phone</dt>
          <dd>
            {employee.phone !== '' ? (
              <a
                className="text-brand-700 hover:underline"
                href={`tel:${employee.phone.replace(/\s/g, '')}`}
              >
                {employee.phone}
              </a>
            ) : (
              <span className="text-slate-400">Not provided</span>
            )}
          </dd>
        </dl>
      }
    >
      <div className="flex items-start justify-between gap-2">
        <EmployeeIdentity
          employee={employee}
          size="lg"
          subtitle={`${employee.designation} · ${DEPARTMENT_LABELS[employee.department]}`}
        />
        <StatusBadge status={employee.status} />
      </div>
      <p className="mt-3 text-sm text-slate-600">
        Joined{' '}
        <time dateTime={employee.dateOfJoining} className="font-medium text-slate-900">
          {formatDate(employee.dateOfJoining)}
        </time>
      </p>
    </Card>
  );
}
