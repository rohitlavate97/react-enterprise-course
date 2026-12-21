import { describe, expect, it } from 'vitest';
import employeesJson from '../../../../public/mock-api/employees.json';
import { EMPLOYEES } from '@/features/employees/data/employees.mock';
import { parseEmployees } from '@/features/employees/model/parseEmployees';
import { ResponseShapeError } from '@/shared/api/fetchJson';

describe('parseEmployees', () => {
  it('accepts the mock API file, which matches the TypeScript sample data', () => {
    expect(parseEmployees(employeesJson)).toEqual(EMPLOYEES);
  });

  it('rejects a response that is not an array', () => {
    expect(() => parseEmployees({ employees: [] })).toThrow(ResponseShapeError);
  });

  it('names the first invalid record', () => {
    const broken = [EMPLOYEES[0], { ...EMPLOYEES[1], department: 'MARKETING' }];
    expect(() => parseEmployees(broken)).toThrow('Employee at index 1 has an invalid shape.');
  });
});
