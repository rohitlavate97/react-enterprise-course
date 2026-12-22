import { z } from 'zod';
import {
  PHONE_PATTERN,
  checkDraftRules,
  employeeDraftSchema,
  requiredText,
  type DraftRules,
  type EmployeeDraft,
} from '@/features/employees/model/employeeSchema';

export const MAX_OFFER_LETTER_BYTES = 2 * 1024 * 1024;
export const MAX_CONTACTS = 3;

export const emergencyContactSchema = z.object({
  name: requiredText('Contact name', 80),
  relationship: requiredText('Relationship', 40),
  phone: z
    .string()
    .trim()
    .min(1, 'Contact phone is required.')
    .regex(PHONE_PATTERN, 'Enter a phone number such as +91 98200 11001.'),
});

/**
 * The onboarding form: every employee draft field, plus a dependent field
 * (contract end date), a field array (emergency contacts) and a file.
 */
export function createOnboardingSchema(rules: DraftRules) {
  return employeeDraftSchema
    .extend({
      contractEndDate: z.union([z.literal(''), z.iso.date('Enter a valid date.')]),
      emergencyContacts: z
        .array(emergencyContactSchema)
        .min(1, 'Add at least one emergency contact.')
        .max(MAX_CONTACTS, `Add at most ${String(MAX_CONTACTS)} emergency contacts.`),
      // The accept attribute on the input is only a hint for the file picker;
      // this is the real check (and the server must check again).
      // Optional at the type level on purpose: a missing value would be a
      // *type* error, and Zod skips every refinement below after a type error.
      // "Required" is checked in superRefine instead.
      offerLetter: z
        .file()
        .mime('application/pdf', 'Upload the offer letter as a PDF.')
        .max(MAX_OFFER_LETTER_BYTES, 'The offer letter must be 2 MB or smaller.')
        .optional(),
    })
    .superRefine((data, context) => {
      checkDraftRules(data, context, rules);
      if (data.offerLetter === undefined) {
        context.addIssue({
          code: 'custom',
          path: ['offerLetter'],
          message: 'Upload the signed offer letter.',
        });
      }
      // Dependent field: required only for contractors.
      if (data.employmentType === 'CONTRACT') {
        if (data.contractEndDate === '') {
          context.addIssue({
            code: 'custom',
            path: ['contractEndDate'],
            message: 'Contract end date is required for contractors.',
          });
        } else if (data.contractEndDate <= data.dateOfJoining) {
          context.addIssue({
            code: 'custom',
            path: ['contractEndDate'],
            message: 'Contract end date must be after the joining date.',
          });
        }
      }
    })
    .transform(({ contractEndDate, offerLetter, ...rest }, context) => {
      // Transforms run only when validation passed, so the file is present;
      // this check just tells TypeScript so.
      if (offerLetter === undefined) {
        context.addIssue({ code: 'custom', path: ['offerLetter'], message: 'Missing file.' });
        return z.NEVER;
      }
      return {
        ...rest,
        offerLetter,
        // A hidden field's leftover value must not leak into the result.
        contractEndDate: rest.employmentType === 'CONTRACT' ? contractEndDate : null,
      };
    });
}

type OnboardingSchema = ReturnType<typeof createOnboardingSchema>;
export type OnboardingInput = z.input<OnboardingSchema>;
export type OnboardingData = z.output<OnboardingSchema>;

/** The part of the onboarding result that becomes an Employee record. */
export function toEmployeeDraft(data: OnboardingData): EmployeeDraft {
  return {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    department: data.department,
    designation: data.designation,
    employmentType: data.employmentType,
    dateOfJoining: data.dateOfJoining,
    status: data.status,
  };
}
