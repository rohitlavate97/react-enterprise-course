import { useRef } from 'react';
import {
  DEPARTMENT_LABELS,
  type Department,
  type EmployeeStatus,
} from '@/features/employees/model/employee';
import type { EmployeeFilters } from '@/features/employees/model/filtering';
import { Button } from '@/shared/components/Button';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useKeyboardShortcut } from '@/shared/hooks/useKeyboardShortcut';

interface DirectoryToolbarProps {
  filters: EmployeeFilters;
  onFiltersChange: (filters: EmployeeFilters) => void;
  resultCount: number;
  totalCount: number;
  canClear: boolean;
  onClear: () => void;
}

const DEPARTMENTS = Object.keys(DEPARTMENT_LABELS) as Department[];

const STATUS_OPTIONS: { value: EmployeeStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_LEAVE', label: 'On leave' },
  { value: 'EXITED', label: 'Exited' },
];

function isDepartment(value: string): value is Department {
  return value in DEPARTMENT_LABELS;
}

function isStatus(value: string): value is EmployeeStatus {
  return STATUS_OPTIONS.some((option) => option.value === value);
}

const FIELD = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900';

/**
 * Search and filter controls. Controlled inputs: the values come from props,
 * and every change is reported up as a complete new filters object.
 */
export function DirectoryToolbar({
  filters,
  onFiltersChange,
  resultCount,
  totalCount,
  canClear,
  onClear,
}: DirectoryToolbarProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  // "/" focuses the search box, as in GitHub, Gmail and many admin tools.
  useKeyboardShortcut('/', () => {
    searchRef.current?.focus();
  });

  // Screen readers hear the count once typing pauses, not on every keystroke.
  const announcement = useDebouncedValue(
    `${String(resultCount)} ${resultCount === 1 ? 'employee' : 'employees'} found`,
    500,
  );

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex min-w-64 flex-1 flex-col gap-1">
        <label htmlFor="employee-search" className="text-xs font-medium text-slate-600">
          Search
        </label>
        <input
          ref={searchRef}
          id="employee-search"
          type="search"
          className={FIELD}
          placeholder="Name, e-mail, code or designation  (press /)"
          value={filters.query}
          onChange={(event) => {
            onFiltersChange({ ...filters, query: event.target.value });
          }}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="employee-department" className="text-xs font-medium text-slate-600">
          Department
        </label>
        <select
          id="employee-department"
          className={FIELD}
          value={filters.department}
          onChange={(event) => {
            const value = event.target.value;
            onFiltersChange({ ...filters, department: isDepartment(value) ? value : 'ALL' });
          }}
        >
          <option value="ALL">All departments</option>
          {DEPARTMENTS.map((department) => (
            <option key={department} value={department}>
              {DEPARTMENT_LABELS[department]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="employee-status" className="text-xs font-medium text-slate-600">
          Status
        </label>
        <select
          id="employee-status"
          className={FIELD}
          value={filters.status}
          onChange={(event) => {
            const value = event.target.value;
            onFiltersChange({ ...filters, status: isStatus(value) ? value : 'ALL' });
          }}
        >
          <option value="ALL">All statuses</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {canClear && (
        <Button variant="ghost" onClick={onClear}>
          Clear filters
        </Button>
      )}

      <p className="ml-auto self-center text-sm text-slate-500">
        Showing {resultCount} of {totalCount}
      </p>
      {/* Debounced live region: announced politely after the user stops typing. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
