import { applyDraft, createEmployee, type EmployeeDraft } from '@/features/employees/model/draft';
import type { Employee } from '@/features/employees/model/employee';
import { fullName } from '@/shared/utils/format';

export interface EmployeesState {
  employees: readonly Employee[];
  /** Feedback for the last change, announced via role="status". */
  notice: string | null;
}

/** Every change that can happen to the employee list, as data. */
export type EmployeesAction =
  | { type: 'created'; draft: EmployeeDraft; id: string }
  | { type: 'updated'; employeeId: string; draft: EmployeeDraft }
  | { type: 'deleted'; employeeIds: readonly string[] }
  | { type: 'markedExited'; employeeIds: readonly string[] };

export function initEmployeesState(employees: readonly Employee[]): EmployeesState {
  return { employees, notice: null };
}

const plural = (count: number) => `${count} ${count === 1 ? 'employee' : 'employees'}`;

/** Compile-time proof that every action type is handled. */
function assertNever(value: never): never {
  throw new Error(`Unhandled action: ${JSON.stringify(value)}`);
}

/**
 * A pure function: (current state, action) → next state. No side effects,
 * no randomness, no clock: the id for a new employee arrives in the action.
 */
export function employeesReducer(state: EmployeesState, action: EmployeesAction): EmployeesState {
  switch (action.type) {
    case 'created': {
      const employee = createEmployee(action.draft, state.employees, action.id);
      return {
        employees: [...state.employees, employee],
        notice: `Added ${fullName(employee)} (${employee.employeeCode}).`,
      };
    }
    case 'updated':
      return {
        employees: state.employees.map((employee) =>
          employee.id === action.employeeId ? applyDraft(employee, action.draft) : employee,
        ),
        notice: `Saved changes to ${fullName(action.draft)}.`,
      };
    case 'deleted': {
      const ids = new Set(action.employeeIds);
      return {
        employees: state.employees.filter((employee) => !ids.has(employee.id)),
        notice: `Deleted ${plural(ids.size)}.`,
      };
    }
    case 'markedExited': {
      const ids = new Set(action.employeeIds);
      return {
        employees: state.employees.map((employee) =>
          ids.has(employee.id) ? { ...employee, status: 'EXITED' } : employee,
        ),
        notice: `Marked ${plural(ids.size)} as exited.`,
      };
    }
    default:
      return assertNever(action);
  }
}
