import type { Employee, EmployeeStatus } from '@/features/employees/model/employee';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * True if the employee joined within `days` days before `asOf` (inclusive).
 * `asOf` is passed in rather than read from the clock so that rendering stays
 * pure and the result is predictable in tests.
 */
export function isNewJoiner(employee: Employee, asOf: string, days = 90): boolean {
  const joined = new Date(employee.dateOfJoining).getTime();
  const reference = new Date(asOf).getTime();
  const age = reference - joined;
  return age >= 0 && age <= days * DAY_MS;
}

export function countByStatus(employees: readonly Employee[]): Record<EmployeeStatus, number> {
  const counts: Record<EmployeeStatus, number> = { ACTIVE: 0, ON_LEAVE: 0, EXITED: 0 };
  for (const employee of employees) {
    counts[employee.status] += 1;
  }
  return counts;
}
