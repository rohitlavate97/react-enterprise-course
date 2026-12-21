/**
 * The Employee domain model. Field names match the PeopleDesk API contract
 * (Roadmap §8), so the same type is reused when real data arrives in Phase 06.
 */

export type Department = 'ENGINEERING' | 'HR' | 'FINANCE' | 'SALES' | 'OPERATIONS' | 'DESIGN';

export type EmploymentType = 'FULL_TIME' | 'CONTRACT' | 'INTERN';

export type EmployeeStatus = 'ACTIVE' | 'ON_LEAVE' | 'EXITED';

export interface Employee {
  readonly id: string;
  readonly employeeCode: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone: string;
  readonly department: Department;
  readonly designation: string;
  readonly employmentType: EmploymentType;
  /** ISO date, e.g. "2023-04-03" */
  readonly dateOfJoining: string;
  readonly managerId: string | null;
  readonly status: EmployeeStatus;
}

export const DEPARTMENT_LABELS: Record<Department, string> = {
  ENGINEERING: 'Engineering',
  HR: 'Human Resources',
  FINANCE: 'Finance',
  SALES: 'Sales',
  OPERATIONS: 'Operations',
  DESIGN: 'Design',
};

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: 'Full-time',
  CONTRACT: 'Contract',
  INTERN: 'Intern',
};
