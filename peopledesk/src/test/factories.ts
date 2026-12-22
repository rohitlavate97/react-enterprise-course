import type { Employee } from '@/features/employees/model/employee';

/**
 * Builds a valid Employee for tests. Override only the fields a test cares
 * about, so each test states its intent and stays readable.
 */
export function buildEmployee(overrides: Partial<Employee> = {}): Employee {
  return {
    id: 'e-test',
    employeeCode: 'EMP-9999',
    firstName: 'Test',
    lastName: 'Employee',
    email: 'test.employee@peopledesk.dev',
    phone: '+91 90000 00000',
    department: 'ENGINEERING',
    designation: 'Software Engineer',
    employmentType: 'FULL_TIME',
    dateOfJoining: '2024-01-15',
    managerId: null,
    status: 'ACTIVE',
    ...overrides,
  };
}
