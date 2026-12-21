import type { EmployeeStatus } from '@/features/employees/model/employee';

const STATUS_STYLES: Record<EmployeeStatus, { label: string; className: string }> = {
  ACTIVE: { label: 'Active', className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  ON_LEAVE: { label: 'On leave', className: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  EXITED: { label: 'Exited', className: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
};

interface StatusBadgeProps {
  status: EmployeeStatus;
}

/** The status is always written as text; colour only reinforces it. */
export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, className } = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
  );
}
