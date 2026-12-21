import {
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  type Employee,
} from '@/features/employees/model/employee';
import { ResponseShapeError } from '@/shared/api/fetchJson';

const STATUSES = new Set(['ACTIVE', 'ON_LEAVE', 'EXITED']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isEmployee(value: unknown): value is Employee {
  if (!isRecord(value)) return false;
  const stringFields = [
    'id',
    'employeeCode',
    'firstName',
    'lastName',
    'email',
    'phone',
    'designation',
    'dateOfJoining',
  ];
  return (
    stringFields.every((field) => typeof value[field] === 'string') &&
    typeof value.department === 'string' &&
    value.department in DEPARTMENT_LABELS &&
    typeof value.employmentType === 'string' &&
    value.employmentType in EMPLOYMENT_TYPE_LABELS &&
    typeof value.status === 'string' &&
    STATUSES.has(value.status) &&
    (value.managerId === null || typeof value.managerId === 'string')
  );
}

/**
 * Validates an API response at runtime. TypeScript types disappear at runtime,
 * so data from outside the app must be checked before it is trusted.
 * Phase 07 replaces this hand-written guard with a Zod schema.
 */
export function parseEmployees(data: unknown): Employee[] {
  if (!Array.isArray(data)) {
    throw new ResponseShapeError('Expected an array of employees.');
  }
  const invalidIndex = data.findIndex((item) => !isEmployee(item));
  if (invalidIndex !== -1) {
    throw new ResponseShapeError(`Employee at index ${String(invalidIndex)} has an invalid shape.`);
  }
  return data as Employee[];
}
