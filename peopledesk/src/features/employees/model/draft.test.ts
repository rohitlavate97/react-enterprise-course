import { describe, expect, it } from 'vitest';
import {
  applyDraft,
  createEmployee,
  draftFromEmployee,
  emptyDraft,
  hasErrors,
  nextEmployeeCode,
  validateDraft,
} from '@/features/employees/model/draft';
import { buildEmployee } from '@/test/factories';

const validDraft = {
  ...emptyDraft('2026-12-21'),
  firstName: '  Kavya ',
  lastName: 'Iyer',
  email: ' Kavya.Iyer@PeopleDesk.dev ',
  designation: 'Data Analyst',
};

describe('validateDraft', () => {
  it('accepts a complete draft', () => {
    expect(hasErrors(validateDraft(validDraft))).toBe(false);
  });

  it('reports every missing required field', () => {
    expect(validateDraft({ ...emptyDraft('2026-12-21'), dateOfJoining: '' })).toEqual({
      firstName: 'First name is required.',
      lastName: 'Last name is required.',
      email: 'E-mail is required.',
      designation: 'Designation is required.',
      dateOfJoining: 'Joining date is required.',
    });
  });

  it('treats whitespace-only values as missing', () => {
    expect(validateDraft({ ...validDraft, firstName: '   ' }).firstName).toBe(
      'First name is required.',
    );
  });

  it('rejects a malformed e-mail', () => {
    expect(validateDraft({ ...validDraft, email: 'kavya@' }).email).toBe(
      'Enter a valid e-mail address.',
    );
  });
});

describe('nextEmployeeCode', () => {
  it('continues from the highest existing code', () => {
    const employees = [
      buildEmployee({ id: '1', employeeCode: 'EMP-1042' }),
      buildEmployee({ id: '2', employeeCode: 'EMP-1101' }),
      buildEmployee({ id: '3', employeeCode: 'LEGACY-7' }),
    ];
    expect(nextEmployeeCode(employees)).toBe('EMP-1102');
  });

  it('starts at EMP-1001 for an empty directory', () => {
    expect(nextEmployeeCode([])).toBe('EMP-1001');
  });
});

describe('createEmployee', () => {
  it('normalises the draft and assigns id, code and manager', () => {
    const employee = createEmployee(
      validDraft,
      [buildEmployee({ employeeCode: 'EMP-1101' })],
      'new-id',
    );
    expect(employee).toMatchObject({
      id: 'new-id',
      employeeCode: 'EMP-1102',
      firstName: 'Kavya',
      email: 'kavya.iyer@peopledesk.dev',
      managerId: null,
    });
  });
});

describe('applyDraft', () => {
  it('changes editable fields and keeps identity fields', () => {
    const original = buildEmployee({
      id: 'e-1',
      employeeCode: 'EMP-1042',
      designation: 'Engineer',
    });
    const updated = applyDraft(original, { ...draftFromEmployee(original), designation: ' Lead ' });
    expect(updated).toMatchObject({ id: 'e-1', employeeCode: 'EMP-1042', designation: 'Lead' });
    expect(updated).not.toBe(original); // a new object
    expect(original.designation).toBe('Engineer'); // original untouched
  });
});
