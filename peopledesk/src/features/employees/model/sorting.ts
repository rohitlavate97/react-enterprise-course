import {
  DEPARTMENT_LABELS,
  type Employee,
  type EmployeeStatus,
} from '@/features/employees/model/employee';
import { fullName } from '@/shared/utils/format';

export type SortKey = 'name' | 'department' | 'dateOfJoining' | 'status';
export type SortDirection = 'asc' | 'desc';

export interface SortState {
  key: SortKey;
  direction: SortDirection;
}

export const DEFAULT_SORT: SortState = { key: 'name', direction: 'asc' };

const SORT_KEYS: readonly SortKey[] = ['name', 'department', 'dateOfJoining', 'status'];

/** Runtime check for values read from outside the app (e.g. localStorage). */
export function isSortState(value: unknown): value is SortState {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    SORT_KEYS.includes(candidate.key as SortKey) &&
    (candidate.direction === 'asc' || candidate.direction === 'desc')
  );
}

// Locale-aware, case-insensitive comparison: "asha" and "Asha" sort together.
const collator = new Intl.Collator('en-IN', { sensitivity: 'base' });

/** Business order for statuses, not alphabetical order. */
const STATUS_ORDER: Record<EmployeeStatus, number> = { ACTIVE: 0, ON_LEAVE: 1, EXITED: 2 };

const COMPARATORS: Record<SortKey, (a: Employee, b: Employee) => number> = {
  name: (a, b) => collator.compare(fullName(a), fullName(b)),
  department: (a, b) =>
    collator.compare(DEPARTMENT_LABELS[a.department], DEPARTMENT_LABELS[b.department]),
  // ISO dates (YYYY-MM-DD) sort correctly as strings
  dateOfJoining: (a, b) => a.dateOfJoining.localeCompare(b.dateOfJoining),
  status: (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
};

/**
 * Returns a NEW sorted array (never sorts the input in place). Ties fall back
 * to name, then id, so the order is fully deterministic.
 */
export function sortEmployees(employees: readonly Employee[], sort: SortState): Employee[] {
  const direction = sort.direction === 'asc' ? 1 : -1;
  const primary = COMPARATORS[sort.key];
  return employees.toSorted(
    (a, b) => primary(a, b) * direction || COMPARATORS.name(a, b) || a.id.localeCompare(b.id),
  );
}

/** Clicking the active column flips direction; clicking another column sorts it ascending. */
export function nextSort(current: SortState, key: SortKey): SortState {
  if (current.key === key) {
    return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { key, direction: 'asc' };
}
