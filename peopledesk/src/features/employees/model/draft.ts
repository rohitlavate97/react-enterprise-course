import type {
  Department,
  Employee,
  EmployeeStatus,
  EmploymentType,
} from '@/features/employees/model/employee';

/**
 * The fields a user can edit. `id`, `employeeCode` and `managerId` are not
 * editable here: the system assigns them.
 */
export interface EmployeeDraft {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  designation: string;
  employmentType: EmploymentType;
  dateOfJoining: string;
  status: EmployeeStatus;
}

export type DraftErrors = Partial<Record<keyof EmployeeDraft, string>>;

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

/** Trim every text field. Applied before validation and before saving. */
export function normaliseDraft(draft: EmployeeDraft): EmployeeDraft {
  return {
    ...draft,
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    email: draft.email.trim().toLowerCase(),
    phone: draft.phone.trim(),
    designation: draft.designation.trim(),
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Minimal rules for Phase 05. Phase 07 replaces this with a Zod schema
 * shared with the API types.
 */
export function validateDraft(draft: EmployeeDraft): DraftErrors {
  const value = normaliseDraft(draft);
  const errors: DraftErrors = {};
  if (value.firstName === '') errors.firstName = 'First name is required.';
  if (value.lastName === '') errors.lastName = 'Last name is required.';
  if (value.email === '') errors.email = 'E-mail is required.';
  else if (!EMAIL_PATTERN.test(value.email)) errors.email = 'Enter a valid e-mail address.';
  if (value.designation === '') errors.designation = 'Designation is required.';
  if (value.dateOfJoining === '') errors.dateOfJoining = 'Joining date is required.';
  return errors;
}

export function hasErrors(errors: DraftErrors): boolean {
  return Object.keys(errors).length > 0;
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
 * Builds a new Employee. The id is passed in rather than generated here, so
 * this function stays pure and testable; callers generate it in an event
 * handler (never during render).
 */
export function createEmployee(
  draft: EmployeeDraft,
  existing: readonly Employee[],
  id: string,
): Employee {
  return {
    ...normaliseDraft(draft),
    id,
    employeeCode: nextEmployeeCode(existing),
    managerId: null,
  };
}

export function applyDraft(employee: Employee, draft: EmployeeDraft): Employee {
  return { ...employee, ...normaliseDraft(draft) };
}
