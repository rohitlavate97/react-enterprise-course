import { describe, expect, it } from 'vitest';
import { nextSort, sortEmployees } from '@/features/employees/model/sorting';
import { buildEmployee } from '@/test/factories';

const meera = buildEmployee({
  id: 'm',
  firstName: 'Meera',
  lastName: 'Joshi',
  department: 'ENGINEERING',
  dateOfJoining: '2019-06-17',
  status: 'ACTIVE',
});
const asha = buildEmployee({
  id: 'a',
  firstName: 'asha',
  lastName: 'Kulkarni',
  department: 'ENGINEERING',
  dateOfJoining: '2023-04-03',
  status: 'ON_LEAVE',
});
const rahul = buildEmployee({
  id: 'r',
  firstName: 'Rahul',
  lastName: 'Deshpande',
  department: 'FINANCE',
  dateOfJoining: '2021-11-08',
  status: 'EXITED',
});

const names = (list: { firstName: string }[]) => list.map((employee) => employee.firstName);

describe('sortEmployees', () => {
  it('sorts by name case-insensitively', () => {
    expect(names(sortEmployees([meera, rahul, asha], { key: 'name', direction: 'asc' }))).toEqual([
      'asha',
      'Meera',
      'Rahul',
    ]);
  });

  it('reverses for descending order', () => {
    expect(names(sortEmployees([meera, rahul, asha], { key: 'name', direction: 'desc' }))).toEqual([
      'Rahul',
      'Meera',
      'asha',
    ]);
  });

  it('sorts dates chronologically', () => {
    expect(
      names(sortEmployees([asha, rahul, meera], { key: 'dateOfJoining', direction: 'asc' })),
    ).toEqual(['Meera', 'Rahul', 'asha']);
  });

  it('sorts status by business order, not alphabetically', () => {
    expect(names(sortEmployees([rahul, asha, meera], { key: 'status', direction: 'asc' }))).toEqual(
      ['Meera', 'asha', 'Rahul'],
    );
  });

  it('breaks ties by name so the order is deterministic', () => {
    // Meera and asha are both in Engineering ("Engineering" < "Finance")
    expect(
      names(sortEmployees([meera, rahul, asha], { key: 'department', direction: 'asc' })),
    ).toEqual(['asha', 'Meera', 'Rahul']);
  });

  it('returns a new array and leaves the input untouched', () => {
    const input = [rahul, asha];
    const output = sortEmployees(input, { key: 'name', direction: 'asc' });
    expect(output).not.toBe(input);
    expect(names(input)).toEqual(['Rahul', 'asha']);
  });
});

describe('nextSort', () => {
  it('flips the direction when the active column is chosen again', () => {
    expect(nextSort({ key: 'name', direction: 'asc' }, 'name')).toEqual({
      key: 'name',
      direction: 'desc',
    });
    expect(nextSort({ key: 'name', direction: 'desc' }, 'name')).toEqual({
      key: 'name',
      direction: 'asc',
    });
  });

  it('starts ascending when a different column is chosen', () => {
    expect(nextSort({ key: 'name', direction: 'desc' }, 'status')).toEqual({
      key: 'status',
      direction: 'asc',
    });
  });
});
