import { describe, expect, it } from 'vitest';
import { emptyDraft } from '@/features/employees/model/draft';
import { employeesReducer, initEmployeesState } from '@/features/employees/model/employeesReducer';
import { buildEmployee } from '@/test/factories';

const asha = buildEmployee({
  id: 'a',
  firstName: 'Asha',
  lastName: 'Kulkarni',
  employeeCode: 'EMP-1042',
});
const rahul = buildEmployee({
  id: 'r',
  firstName: 'Rahul',
  lastName: 'Deshpande',
  employeeCode: 'EMP-1057',
});
const initial = initEmployeesState([asha, rahul]);

describe('employeesReducer', () => {
  it('starts without a notice', () => {
    expect(initial).toEqual({ employees: [asha, rahul], notice: null });
  });

  it('creates an employee with the id from the action and the next code', () => {
    const draft = {
      ...emptyDraft('2026-12-21'),
      firstName: 'Kavya',
      lastName: 'Iyer',
      email: 'k@x.dev',
      designation: 'Analyst',
    };
    const next = employeesReducer(initial, { type: 'created', draft, id: 'new-id' });
    expect(next.employees.at(-1)).toMatchObject({
      id: 'new-id',
      employeeCode: 'EMP-1058',
      firstName: 'Kavya',
    });
    expect(next.notice).toBe('Added Kavya Iyer (EMP-1058).');
  });

  it('updates only the targeted employee', () => {
    const next = employeesReducer(initial, {
      type: 'updated',
      employeeId: 'a',
      draft: {
        ...emptyDraft('2026-12-21'),
        firstName: 'Asha',
        lastName: 'K',
        email: 'a@x.dev',
        designation: 'Lead',
      },
    });
    expect(next.employees[0]).toMatchObject({
      id: 'a',
      designation: 'Lead',
      employeeCode: 'EMP-1042',
    });
    expect(next.employees[1]).toBe(rahul); // untouched: same object
  });

  it('deletes and marks as exited in bulk', () => {
    expect(employeesReducer(initial, { type: 'deleted', employeeIds: ['a'] }).employees).toEqual([
      rahul,
    ]);
    const exited = employeesReducer(initial, { type: 'markedExited', employeeIds: ['a', 'r'] });
    expect(exited.employees.map((e) => e.status)).toEqual(['EXITED', 'EXITED']);
    expect(exited.notice).toBe('Marked 2 employees as exited.');
  });

  it('never mutates the previous state', () => {
    const snapshot = structuredClone(initial);
    employeesReducer(initial, { type: 'deleted', employeeIds: ['a'] });
    expect(initial).toEqual(snapshot);
  });
});
