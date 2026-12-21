import type { EmployeeStatus } from '@/features/employees/model/employee';
import { Badge, type BadgeTone } from '@/shared/components/Badge';

const STATUS_BADGES: Record<EmployeeStatus, { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: 'Active', tone: 'success' },
  ON_LEAVE: { label: 'On leave', tone: 'warning' },
  EXITED: { label: 'Exited', tone: 'neutral' },
};

interface StatusBadgeProps {
  status: EmployeeStatus;
}

/** Specialisation: maps an employee status onto the generic Badge. */
export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, tone } = STATUS_BADGES[status];
  return <Badge tone={tone}>{label}</Badge>;
}
