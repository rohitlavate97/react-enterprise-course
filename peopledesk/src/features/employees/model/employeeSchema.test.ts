import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { emptyDraft } from '@/features/employees/model/draft';
import {
  createEmployeeDraftSchema,
  employeeDraftSchema,
  employeeSchema,
} from '@/features/employees/model/employeeSchema';
import { buildEmployee } from '@/test/factories';

const TODAY = '2026-12-21';
const validInput = {
  ...emptyDraft(TODAY),
  firstName: '  Kavya ',
  lastName: 'Iyer',
  email: ' Kavya.Iyer@PeopleDesk.dev ',
  designation: 'Data Analyst',
};

/** Field name → first message, for readable assertions. */
function messages(result: z.ZodSafeParseResult<unknown>): Record<string, string> {
  if (result.success) return {};
  const byField: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0]);
    byField[field] ??= issue.message;
  }
  return byField;
}

describe('employeeDraftSchema', () => {
  it('accepts a complete draft and normalises it', () => {
    const result = employeeDraftSchema.parse(validInput);
    expect(result.firstName).toBe('Kavya');
    expect(result.email).toBe('kavya.iyer@peopledesk.dev');
  });

  it('reports every missing required field', () => {
    const result = employeeDraftSchema.safeParse(emptyDraft(TODAY));
    expect(messages(result)).toEqual({
      firstName: 'First name is required.',
      lastName: 'Last name is required.',
      email: 'E-mail is required.',
      designation: 'Designation is required.',
    });
  });

  it('treats whitespace-only values as missing', () => {
    const result = employeeDraftSchema.safeParse({ ...validInput, firstName: '   ' });
    expect(messages(result)).toEqual({ firstName: 'First name is required.' });
  });

  it.each([
    ['email', 'kavya@', 'Enter a valid e-mail address.'],
    ['phone', '12ab', 'Enter a phone number such as +91 98200 11001.'],
    ['dateOfJoining', '21/12/2026', 'Enter a valid joining date.'],
    ['firstName', 'K'.repeat(51), 'First name must be 50 characters or fewer.'],
  ])('rejects an invalid %s', (field, value, message) => {
    const result = employeeDraftSchema.safeParse({ ...validInput, [field]: value });
    expect(messages(result)).toEqual({ [field]: message });
  });

  it('accepts an empty phone number (optional field)', () => {
    expect(employeeDraftSchema.safeParse({ ...validInput, phone: '' }).success).toBe(true);
  });
});

describe('createEmployeeDraftSchema (business rules)', () => {
  const schema = createEmployeeDraftSchema({
    today: TODAY,
    takenEmails: new Set(['asha.kulkarni@peopledesk.dev']),
  });

  it('rejects an e-mail another employee uses, ignoring case', () => {
    const result = schema.safeParse({ ...validInput, email: 'Asha.Kulkarni@peopledesk.dev' });
    expect(messages(result)).toEqual({
      email: 'Another employee already uses this e-mail address.',
    });
  });

  it('rejects a joining date more than 180 days ahead', () => {
    expect(messages(schema.safeParse({ ...validInput, dateOfJoining: '2027-06-20' }))).toEqual({
      dateOfJoining: 'Joining date cannot be more than 6 months ahead.',
    });
    expect(schema.safeParse({ ...validInput, dateOfJoining: '2027-06-19' }).success).toBe(true);
  });

  it('rejects "on leave" for someone who has not joined yet', () => {
    const result = schema.safeParse({
      ...validInput,
      dateOfJoining: '2027-01-04',
      status: 'ON_LEAVE',
    });
    expect(messages(result)).toEqual({
      status: 'Someone who has not joined yet cannot be on leave.',
    });
  });
});

describe('employeeSchema (API contract)', () => {
  it('accepts a valid employee', () => {
    expect(employeeSchema.safeParse(buildEmployee()).success).toBe(true);
  });

  it('rejects unknown enum values and malformed codes', () => {
    expect(employeeSchema.safeParse(buildEmployee({ employeeCode: 'E-1' })).success).toBe(false);
    expect(employeeSchema.safeParse({ ...buildEmployee(), status: 'RETIRED' }).success).toBe(false);
  });
});
