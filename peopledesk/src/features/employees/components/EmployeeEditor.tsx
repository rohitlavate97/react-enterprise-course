import { zodResolver } from '@hookform/resolvers/zod';
import type { KeyboardEvent } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { EmployeeFormFields } from '@/features/employees/components/EmployeeFormFields';
import { draftFromEmployee, emptyDraft } from '@/features/employees/model/draft';
import type { Employee } from '@/features/employees/model/employee';
import {
  createEmployeeDraftSchema,
  type EmployeeDraft,
  type EmployeeDraftInput,
} from '@/features/employees/model/employeeSchema';
import { Button } from '@/shared/components/Button';
import { fullName } from '@/shared/utils/format';

export type EditorMode = { kind: 'add' } | { kind: 'edit'; employee: Employee };

const NO_EMAILS: ReadonlySet<string> = new Set();

interface EmployeeEditorProps {
  mode: EditorMode;
  /** Default joining date for new employees, and "today" for date rules. */
  today: string;
  /** E-mails used by other employees (lower-case). */
  takenEmails?: ReadonlySet<string>;
  onSave: (draft: EmployeeDraft) => void;
  onCancel: () => void;
}

/**
 * Add or edit an employee with React Hook Form and the shared Zod schema.
 * The form owns its values; the parent only hears about the validated result.
 */
export function EmployeeEditor({
  mode,
  today,
  takenEmails = NO_EMAILS,
  onSave,
  onCancel,
}: EmployeeEditorProps) {
  const form = useForm<EmployeeDraftInput, unknown, EmployeeDraft>({
    resolver: zodResolver(createEmployeeDraftSchema({ today, takenEmails })),
    // Read once, on mount. The parent gives the editor a key per employee.
    defaultValues: mode.kind === 'edit' ? draftFromEmployee(mode.employee) : emptyDraft(today),
    // Validate on submit first, then re-validate each field as it changes:
    // no errors while the user is still filling the form in.
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const { handleSubmit } = form;

  const title = mode.kind === 'edit' ? `Edit ${fullName(mode.employee)}` : 'Add employee';

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Escape') onCancel();
  }

  return (
    // FormProvider shares the form with nested field components via context.
    <FormProvider {...form}>
      <form
        noValidate // our messages, not the browser's inconsistent bubbles
        aria-label={title}
        // handleSubmit calls preventDefault, validates with the resolver, focuses
        // the first invalid field on failure, and passes the parsed output on
        // success. It calls back with (data, event): pass only the data on.
        onSubmit={(event) =>
          void handleSubmit((draft) => {
            onSave(draft);
          })(event)
        }
        onKeyDown={handleKeyDown}
        className="rounded-lg border border-brand-100 bg-white p-5 shadow-sm"
      >
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <EmployeeFormFields
            fields={[
              'firstName',
              'lastName',
              'email',
              'phone',
              'designation',
              'department',
              'employmentType',
              'dateOfJoining',
              'status',
            ]}
          />
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">{mode.kind === 'edit' ? 'Save changes' : 'Add employee'}</Button>
        </div>
      </form>
    </FormProvider>
  );
}
