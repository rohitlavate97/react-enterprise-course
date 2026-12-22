import type { Employee } from '@/features/employees/model/employee';
import type { EmployeeDraft } from '@/features/employees/model/employeeSchema';

// The draft type now comes from the Zod schema: one source of truth for the
// form's fields, their types and their rules.
export type { EmployeeDraft } from '@/features/employees/model/employeeSchema';

export function emptyDraft(today: string): EmployeeDraft {
  return {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: 'ENGINEERING',
    designation: '',
    employmentType: 'FULL_TIME',
    dateOfJoining: today,
    status: 'ACTIVE',
  };
}

export function draftFromEmployee(employee: Employee): EmployeeDraft {
  return {
    firstName: employee.firstName,
    lastName: employee.lastName,
    email: employee.email,
    phone: employee.phone,
    department: employee.department,
    designation: employee.designation,
    employmentType: employee.employmentType,
    dateOfJoining: employee.dateOfJoining,
    status: employee.status,
  };
}

/** "EMP-1101" is the highest code → "EMP-1102". */
export function nextEmployeeCode(employees: readonly Employee[]): string {
  const highest = employees.reduce((max, employee) => {
    const number = Number(employee.employeeCode.replace(/^EMP-/, ''));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 1000);
  return `EMP-${String(highest + 1).padStart(4, '0')}`;
}

/**
 * Builds a new Employee from a validated draft (already trimmed by the schema).
 * The id is passed in so this function stays pure and testable; callers
 * generate it in an event handler (never during render).
 */
export function createEmployee(
  draft: EmployeeDraft,
  existing: readonly Employee[],
  id: string,
): Employee {
  return {
    ...draft,
    id,
    employeeCode: nextEmployeeCode(existing),
    managerId: null,
  };
}

export function applyDraft(employee: Employee, draft: EmployeeDraft): Employee {
  return { ...employee, ...draft };
}
