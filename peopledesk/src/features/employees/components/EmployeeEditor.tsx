import { useState, type KeyboardEvent, type ReactNode, type SubmitEvent } from 'react';
import {
  DEPARTMENT_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  type Department,
  type Employee,
  type EmployeeStatus,
  type EmploymentType,
} from '@/features/employees/model/employee';
import {
  draftFromEmployee,
  emptyDraft,
  hasErrors,
  normaliseDraft,
  validateDraft,
  type EmployeeDraft,
} from '@/features/employees/model/draft';
import { Button } from '@/shared/components/Button';
import { fullName } from '@/shared/utils/format';

export type EditorMode = { kind: 'add' } | { kind: 'edit'; employee: Employee };

interface EmployeeEditorProps {
  mode: EditorMode;
  /** Default joining date for new employees. */
  today: string;
  onSave: (draft: EmployeeDraft) => void;
  onCancel: () => void;
}

const STATUS_LABELS: Record<EmployeeStatus, string> = {
  ACTIVE: 'Active',
  ON_LEAVE: 'On leave',
  EXITED: 'Exited',
};

const isDepartment = (value: string): value is Department => value in DEPARTMENT_LABELS;
const isEmploymentType = (value: string): value is EmploymentType =>
  value in EMPLOYMENT_TYPE_LABELS;
const isStatus = (value: string): value is EmployeeStatus => value in STATUS_LABELS;

const INPUT =
  'w-full rounded-md border border-slate-300 px-3 py-2 text-sm aria-invalid:border-red-500';

/**
 * Add or edit an employee. Holds its own draft until the user saves; the
 * parent only hears about the result. Full form tooling (React Hook Form +
 * Zod) replaces this hand-written version in Phase 07.
 */
export function EmployeeEditor({ mode, today, onSave, onCancel }: EmployeeEditorProps) {
  // The initial value is read on the first render only. The parent gives this
  // component a `key` per employee so switching employees starts a fresh draft.
  const [draft, setDraft] = useState<EmployeeDraft>(() =>
    mode.kind === 'edit' ? draftFromEmployee(mode.employee) : emptyDraft(today),
  );
  const [showErrors, setShowErrors] = useState(false);

  // Derived, not stored: errors always match the current draft.
  const errors = showErrors ? validateDraft(draft) : {};
  const title = mode.kind === 'edit' ? `Edit ${fullName(mode.employee)}` : 'Add employee';

  /** Typed, immutable update of one field. `K` ties the field name to its value type. */
  function update<K extends keyof EmployeeDraft>(field: K, value: EmployeeDraft[K]) {
    setDraft((previous) => ({ ...previous, [field]: value }));
  }

  function fieldProps(field: keyof EmployeeDraft) {
    const error = errors[field];
    return {
      id: `employee-${field}`,
      name: field,
      'aria-invalid': error !== undefined,
      'aria-describedby': error !== undefined ? `employee-${field}-error` : undefined,
    };
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser's full-page form submission
    const validation = validateDraft(draft);
    if (hasErrors(validation)) {
      setShowErrors(true);
      // Move focus to the first invalid field so keyboard and screen-reader users land on it.
      const [firstInvalid] = Object.keys(validation);
      if (firstInvalid) document.getElementById(`employee-${firstInvalid}`)?.focus();
      return;
    }
    onSave(normaliseDraft(draft));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Escape') {
      onCancel();
    }
  }

  return (
    <form
      noValidate // we show our own messages; the browser's bubbles are inconsistent
      aria-label={title}
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      className="rounded-lg border border-brand-100 bg-white p-5 shadow-sm"
    >
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="First name" field="firstName" error={errors.firstName}>
          <input
            {...fieldProps('firstName')}
            className={INPUT}
            value={draft.firstName}
            onChange={(event) => {
              update('firstName', event.target.value);
            }}
          />
        </Field>
        <Field label="Last name" field="lastName" error={errors.lastName}>
          <input
            {...fieldProps('lastName')}
            className={INPUT}
            value={draft.lastName}
            onChange={(event) => {
              update('lastName', event.target.value);
            }}
          />
        </Field>
        <Field label="E-mail" field="email" error={errors.email}>
          <input
            {...fieldProps('email')}
            type="email"
            className={INPUT}
            value={draft.email}
            onChange={(event) => {
              update('email', event.target.value);
            }}
          />
        </Field>
        <Field label="Phone" field="phone" error={errors.phone}>
          <input
            {...fieldProps('phone')}
            type="tel"
            className={INPUT}
            value={draft.phone}
            onChange={(event) => {
              update('phone', event.target.value);
            }}
          />
        </Field>
        <Field label="Designation" field="designation" error={errors.designation}>
          <input
            {...fieldProps('designation')}
            className={INPUT}
            value={draft.designation}
            onChange={(event) => {
              update('designation', event.target.value);
            }}
          />
        </Field>
        <Field label="Department" field="department" error={errors.department}>
          <select
            {...fieldProps('department')}
            className={INPUT}
            value={draft.department}
            onChange={(event) => {
              const value = event.target.value;
              if (isDepartment(value)) update('department', value);
            }}
          >
            {Object.entries(DEPARTMENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Employment type" field="employmentType" error={errors.employmentType}>
          <select
            {...fieldProps('employmentType')}
            className={INPUT}
            value={draft.employmentType}
            onChange={(event) => {
              const value = event.target.value;
              if (isEmploymentType(value)) update('employmentType', value);
            }}
          >
            {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Joining date" field="dateOfJoining" error={errors.dateOfJoining}>
          <input
            {...fieldProps('dateOfJoining')}
            type="date"
            className={INPUT}
            value={draft.dateOfJoining}
            onChange={(event) => {
              update('dateOfJoining', event.target.value);
            }}
          />
        </Field>
        <Field label="Status" field="status" error={errors.status}>
          <select
            {...fieldProps('status')}
            className={INPUT}
            value={draft.status}
            onChange={(event) => {
              const value = event.target.value;
              if (isStatus(value)) update('status', value);
            }}
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{mode.kind === 'edit' ? 'Save changes' : 'Add employee'}</Button>
      </div>
    </form>
  );
}

interface FieldProps {
  label: string;
  field: keyof EmployeeDraft;
  error: string | undefined;
  children: ReactNode;
}

function Field({ label, field, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={`employee-${field}`} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error !== undefined && (
        <p id={`employee-${field}-error`} className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
