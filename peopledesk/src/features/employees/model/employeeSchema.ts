import { z } from 'zod';
import type {
  Department,
  Employee,
  EmployeeStatus,
  EmploymentType,
} from '@/features/employees/model/employee';
import { addDays } from '@/shared/utils/dates';

export const DEPARTMENTS = [
  'ENGINEERING',
  'HR',
  'FINANCE',
  'SALES',
  'OPERATIONS',
  'DESIGN',
] as const satisfies readonly Department[];
export const EMPLOYMENT_TYPES = [
  'FULL_TIME',
  'CONTRACT',
  'INTERN',
] as const satisfies readonly EmploymentType[];
export const EMPLOYEE_STATUSES = [
  'ACTIVE',
  'ON_LEAVE',
  'EXITED',
] as const satisfies readonly EmployeeStatus[];

/**
 * The API contract for one employee. Strict about shape and enum values,
 * lenient about formatting: the server owns its data, the client only checks
 * that it can safely use it. `satisfies` proves the schema's output matches
 * the hand-written Employee type, so the two can never drift apart silently.
 */
export const employeeSchema = z.object({
  id: z.string().min(1),
  employeeCode: z.string().regex(/^EMP-\d{4}$/),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
  department: z.enum(DEPARTMENTS),
  designation: z.string(),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  dateOfJoining: z.iso.date(),
  managerId: z.string().nullable(),
  status: z.enum(EMPLOYEE_STATUSES),
}) satisfies z.ZodType<Employee>;

export const employeeListSchema = z.array(employeeSchema);

export const PHONE_PATTERN = /^\+?[0-9][0-9 ]{8,15}$/;

export function requiredText(label: string, max: number) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be ${String(max)} characters or fewer.`);
}

/**
 * What the employee form submits. Unlike the API schema it is strict about
 * formatting, and it normalises as it validates: the parsed output is trimmed
 * and the e-mail is lower-cased, so no other code has to remember to do it.
 */
export const employeeDraftSchema = z.object({
  firstName: requiredText('First name', 50),
  lastName: requiredText('Last name', 50),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'E-mail is required.')
    .pipe(z.email('Enter a valid e-mail address.')),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || PHONE_PATTERN.test(value),
      'Enter a phone number such as +91 98200 11001.',
    ),
  department: z.enum(DEPARTMENTS),
  designation: requiredText('Designation', 80),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  dateOfJoining: z.iso.date('Enter a valid joining date.'),
  status: z.enum(EMPLOYEE_STATUSES),
});

/** What the form holds while the user types (before trimming). */
export type EmployeeDraftInput = z.input<typeof employeeDraftSchema>;
/** What the form hands to the rest of the app after validation. */
export type EmployeeDraft = z.output<typeof employeeDraftSchema>;

export interface DraftRules {
  /** ISO date treated as "today"; passed in so the schema stays pure and testable. */
  today: string;
  /** Lower-cased e-mails already used by other employees. */
  takenEmails: ReadonlySet<string>;
}

/**
 * Business rules that need context, shared by the editor and the onboarding
 * wizard. In Zod 4 refinements run even when other fields have failed their
 * checks (they are skipped only if a value has the wrong type), so every
 * problem is reported at once.
 */
export function checkDraftRules(
  draft: EmployeeDraft,
  context: z.RefinementCtx,
  { today, takenEmails }: DraftRules,
): void {
  if (takenEmails.has(draft.email)) {
    context.addIssue({
      code: 'custom',
      path: ['email'],
      message: 'Another employee already uses this e-mail address.',
    });
  }
  if (draft.dateOfJoining > addDays(today, 180)) {
    context.addIssue({
      code: 'custom',
      path: ['dateOfJoining'],
      message: 'Joining date cannot be more than 6 months ahead.',
    });
  }
  if (draft.status === 'ON_LEAVE' && draft.dateOfJoining > today) {
    context.addIssue({
      code: 'custom',
      path: ['status'],
      message: 'Someone who has not joined yet cannot be on leave.',
    });
  }
}

/** The draft schema plus the context-dependent business rules. */
export function createEmployeeDraftSchema(rules: DraftRules) {
  return employeeDraftSchema.superRefine((draft, context) => {
    checkDraftRules(draft, context, rules);
  });
}
