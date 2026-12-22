import { useFormContext, useFormState } from 'react-hook-form';
import {
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  type EmployeeStatus,
} from '@/features/employees/model/employee';
import type { EmployeeDraftInput } from '@/features/employees/model/employeeSchema';
import { FormField } from '@/shared/forms/FormField';
import { INPUT_CLASS, fieldA11y } from '@/shared/forms/fieldA11y';

export type EmployeeField = keyof EmployeeDraftInput;

const STATUS_LABELS: Record<EmployeeStatus, string> = {
  ACTIVE: 'Active',
  ON_LEAVE: 'On leave',
  EXITED: 'Exited',
};

const LABELS: Record<EmployeeField, string> = {
  firstName: 'First name',
  lastName: 'Last name',
  email: 'E-mail',
  phone: 'Phone',
  designation: 'Designation',
  department: 'Department',
  employmentType: 'Employment type',
  dateOfJoining: 'Joining date',
  status: 'Status',
};

const OPTIONS: Partial<Record<EmployeeField, Record<string, string>>> = {
  department: DEPARTMENT_LABELS,
  employmentType: EMPLOYMENT_TYPE_LABELS,
  status: STATUS_LABELS,
};

const INPUT_TYPES: Partial<Record<EmployeeField, string>> = {
  email: 'email',
  phone: 'tel',
  dateOfJoining: 'date',
};

const HINTS: Partial<Record<EmployeeField, string>> = {
  phone: 'Optional. Include the country code, e.g. +91.',
};

interface EmployeeFormFieldsProps {
  /** Which fields to render, in order. The wizard shows a few per step. */
  fields: readonly EmployeeField[];
}

/**
 * The employee form controls, shared by the editor and the onboarding wizard.
 * Must be rendered inside a <FormProvider> whose values include every
 * EmployeeDraftInput field (the wizard's form has extra fields; that is fine).
 */
export function EmployeeFormFields({ fields }: EmployeeFormFieldsProps) {
  const { register, control } = useFormContext<EmployeeDraftInput>();
  // useFormState gives this component its own subscription to errors, so it
  // re-renders when they change even if its parent is memoized by the compiler.
  const { errors } = useFormState({ control });
  return fields.map((field) => {
    const id = `employee-${field}`;
    const error = errors[field]?.message;
    const hint = HINTS[field];
    const a11y = fieldA11y(id, error, hint !== undefined);
    const options = OPTIONS[field];
    return (
      <FormField key={field} id={id} label={LABELS[field]} error={error} hint={hint}>
        {options ? (
          <select {...a11y} {...register(field)} className={INPUT_CLASS}>
            {Object.entries(options).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        ) : (
          <input
            {...a11y}
            {...register(field)}
            type={INPUT_TYPES[field] ?? 'text'}
            className={INPUT_CLASS}
          />
        )}
      </FormField>
    );
  });
}
