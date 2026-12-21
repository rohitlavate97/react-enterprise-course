import type { Employee } from '@/features/employees/model/employee';
import { Avatar } from '@/shared/components/Avatar';
import { fullName } from '@/shared/utils/format';

type IdentitySize = 'sm' | 'lg';

interface EmployeeIdentityProps {
  employee: Employee;
  subtitle: string;
  size?: IdentitySize;
}

const NAME_CLASSES: Record<IdentitySize, string> = {
  sm: 'font-medium text-slate-900',
  lg: 'truncate font-semibold text-slate-900',
};

/** Avatar + name + subtitle. Adopted from Phase 02, exercise I1. */
export function EmployeeIdentity({ employee, subtitle, size = 'sm' }: EmployeeIdentityProps) {
  const name = fullName(employee);
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={name} size={size} />
      <div className="min-w-0">
        <p className={NAME_CLASSES[size]}>{name}</p>
        <p className="truncate text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}
