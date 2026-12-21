import type { Department, Employee, EmployeeStatus } from '@/features/employees/model/employee';
import { fullName } from '@/shared/utils/format';

export interface EmployeeFilters {
  /** Free-text search across name, e-mail, employee code and designation. */
  query: string;
  department: Department | 'ALL';
  status: EmployeeStatus | 'ALL';
}

export const DEFAULT_FILTERS: EmployeeFilters = {
  query: '',
  department: 'ALL',
  status: 'ALL',
};

/**
 * Lower-case and strip accents, so "jose" finds "José" and "ASHA" finds "Asha".
 * NFD splits "é" into "e" + a combining accent, which the regex then removes.
 */
export function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function matchesQuery(employee: Employee, query: string): boolean {
  const needle = normalise(query);
  if (needle === '') return true;
  const haystack = [
    fullName(employee),
    employee.email,
    employee.employeeCode,
    employee.designation,
  ];
  return haystack.some((field) => normalise(field).includes(needle));
}

export function filterEmployees(
  employees: readonly Employee[],
  filters: EmployeeFilters,
): Employee[] {
  return employees.filter(
    (employee) =>
      (filters.department === 'ALL' || employee.department === filters.department) &&
      (filters.status === 'ALL' || employee.status === filters.status) &&
      matchesQuery(employee, filters.query),
  );
}

export function hasActiveFilters(filters: EmployeeFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.department !== DEFAULT_FILTERS.department ||
    filters.status !== DEFAULT_FILTERS.status
  );
}
