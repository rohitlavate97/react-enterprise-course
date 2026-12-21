import { useReducer } from 'react';
import {
  employeesReducer,
  initEmployeesState,
  type EmployeesState,
} from '@/features/employees/model/employeesReducer';
import type { Employee } from '@/features/employees/model/employee';
import type { EmployeeMutations } from '@/features/employees/model/mutations';

/**
 * Local store for the employee list: a reducer plus the EmployeeMutations
 * contract the view expects. The view does not know a reducer exists.
 */
export function useEmployeeStore(initialEmployees: readonly Employee[]): {
  state: EmployeesState;
  mutations: EmployeeMutations;
} {
  // The third argument computes the initial state once, from the second.
  const [state, dispatch] = useReducer(employeesReducer, initialEmployees, initEmployeesState);

  const mutations: EmployeeMutations = {
    // Side effects (generating an id) happen here, in the event handler,
    // so the reducer stays pure.
    onCreate: (draft) => {
      dispatch({ type: 'created', draft, id: crypto.randomUUID() });
    },
    onUpdate: (employeeId, draft) => {
      dispatch({ type: 'updated', employeeId, draft });
    },
    onDelete: (employeeIds) => {
      dispatch({ type: 'deleted', employeeIds });
    },
    onMarkExited: (employeeIds) => {
      dispatch({ type: 'markedExited', employeeIds });
    },
  };

  return { state, mutations };
}
