import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm, useWatch, type FieldErrors } from 'react-hook-form';
import { EmployeeFormFields } from '@/features/employees/components/EmployeeFormFields';
import { emptyDraft } from '@/features/employees/model/draft';
import { DEPARTMENT_LABELS, EMPLOYMENT_TYPE_LABELS } from '@/features/employees/model/employee';
import { DocumentsStep } from '@/features/onboarding/DocumentsStep';
import {
  createOnboardingSchema,
  type OnboardingData,
  type OnboardingInput,
} from '@/features/onboarding/onboardingSchema';
import { Button } from '@/shared/components/Button';
import { FormField } from '@/shared/forms/FormField';
import { INPUT_CLASS, fieldA11y } from '@/shared/forms/fieldA11y';
import { formatDate } from '@/shared/utils/format';

type OnboardingField = keyof OnboardingInput;

interface Step {
  title: string;
  /** Fields validated before leaving the step. */
  fields: readonly OnboardingField[];
}

const STEPS: readonly Step[] = [
  { title: 'Personal details', fields: ['firstName', 'lastName', 'email', 'phone'] },
  {
    title: 'Job',
    fields: ['department', 'designation', 'employmentType', 'dateOfJoining', 'contractEndDate'],
  },
  { title: 'Documents', fields: ['emergencyContacts', 'offerLetter'] },
  { title: 'Review', fields: [] },
];
const LAST_STEP = STEPS.length - 1;

/** Stable ref callback: focuses the element once, when it mounts. */
function focusOnMount(node: HTMLElement | null) {
  node?.focus();
}

/** The first step that contains a field with an error, or -1. */
function firstStepWithError(errors: FieldErrors<OnboardingInput>): number {
  return STEPS.findIndex((step) => step.fields.some((field) => field in errors));
}

interface OnboardingWizardProps {
  today: string;
  takenEmails: ReadonlySet<string>;
  onComplete: (data: OnboardingData) => void;
  onCancel: () => void;
}

/**
 * Four-step onboarding: personal → job → documents → review. One React Hook
 * Form instance holds every step's values, so going back never loses data;
 * each step validates only its own fields before moving on.
 */
export function OnboardingWizard({
  today,
  takenEmails,
  onComplete,
  onCancel,
}: OnboardingWizardProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const form = useForm<OnboardingInput, unknown, OnboardingData>({
    resolver: zodResolver(createOnboardingSchema({ today, takenEmails })),
    defaultValues: {
      ...emptyDraft(today),
      contractEndDate: '',
      emergencyContacts: [{ name: '', relationship: '', phone: '' }],
      // offerLetter has no sensible default: it stays undefined until chosen.
    },
  });
  const { register, control, trigger, handleSubmit, formState } = form;
  // useWatch subscribes in a way the React Compiler understands (unlike
  // watch() or getValues() during render).
  const values = useWatch({ control });

  const step = STEPS[stepIndex] ?? { title: '', fields: [] };
  const isLast = stepIndex === LAST_STEP;
  const isContract = values.employmentType === 'CONTRACT';
  const endDateError = formState.errors.contractEndDate?.message;

  async function goNext() {
    // Validate only this step's fields; focus the first invalid one.
    const valid = await trigger(step.fields, { shouldFocus: true });
    if (valid) setStepIndex((index) => Math.min(index + 1, LAST_STEP));
  }

  const submit = handleSubmit(
    (data) => {
      onComplete(data);
    },
    (submitErrors) => {
      // A check can still fail at the end, e.g. if the list of taken e-mails
      // changed while the user was on a later step: go back to the field's step.
      const index = firstStepWithError(submitErrors);
      if (index !== -1) setStepIndex(index);
    },
  );

  return (
    <FormProvider {...form}>
      <form
        noValidate
        aria-label="Onboard new hire"
        onSubmit={(event) => void submit(event)}
        className="rounded-lg border border-brand-100 bg-white p-5 shadow-sm"
      >
        <ol aria-label="Onboarding progress" className="flex flex-wrap gap-4 text-sm">
          {STEPS.map((item, index) => (
            <li
              key={item.title}
              aria-current={index === stepIndex ? 'step' : undefined}
              className={index === stepIndex ? 'font-semibold text-brand-700' : 'text-slate-500'}
            >
              {index + 1}. {item.title}
            </li>
          ))}
        </ol>

        {/* key={stepIndex}: a new heading per step, focused on mount, so
            keyboard and screen-reader users hear where they are. */}
        <h3
          key={stepIndex}
          ref={focusOnMount}
          tabIndex={-1}
          className="mt-4 text-base font-semibold text-slate-900 outline-none"
        >
          Step {stepIndex + 1} of {STEPS.length}: {step.title}
        </h3>

        {stepIndex === 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <EmployeeFormFields fields={['firstName', 'lastName', 'email', 'phone']} />
          </div>
        )}

        {stepIndex === 1 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <EmployeeFormFields
              fields={['department', 'designation', 'employmentType', 'dateOfJoining']}
            />
            {/* Dependent field: rendered (and required) only for contractors. */}
            {isContract && (
              <FormField
                id="onboarding-contractEndDate"
                label="Contract end date"
                error={endDateError}
              >
                <input
                  {...fieldA11y('onboarding-contractEndDate', endDateError)}
                  {...register('contractEndDate')}
                  type="date"
                  className={INPUT_CLASS}
                />
              </FormField>
            )}
          </div>
        )}

        {stepIndex === 2 && <DocumentsStep />}

        {isLast && (
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-slate-500">Name</dt>
            <dd>
              {values.firstName} {values.lastName}
            </dd>
            <dt className="text-slate-500">E-mail</dt>
            <dd>{values.email}</dd>
            <dt className="text-slate-500">Phone</dt>
            <dd>{values.phone === '' ? 'Not provided' : values.phone}</dd>
            <dt className="text-slate-500">Job</dt>
            <dd>
              {values.designation}
              {values.department && `, ${DEPARTMENT_LABELS[values.department]}`}
            </dd>
            <dt className="text-slate-500">Employment</dt>
            <dd>
              {values.employmentType && EMPLOYMENT_TYPE_LABELS[values.employmentType]}
              {values.dateOfJoining && `, joining ${formatDate(values.dateOfJoining)}`}
              {isContract &&
                values.contractEndDate &&
                `, until ${formatDate(values.contractEndDate)}`}
            </dd>
            <dt className="text-slate-500">Emergency contacts</dt>
            <dd>
              {values.emergencyContacts
                ?.map((contact) => `${contact.name ?? ''} (${contact.relationship ?? ''})`)
                .join(', ')}
            </dd>
            <dt className="text-slate-500">Offer letter</dt>
            <dd>{values.offerLetter instanceof File ? values.offerLetter.name : 'Missing'}</dd>
          </dl>
        )}

        <div className="mt-5 flex justify-between gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <div className="flex gap-2">
            {stepIndex > 0 && (
              <Button
                variant="secondary"
                onClick={() => {
                  setStepIndex((index) => index - 1);
                }}
              >
                Back
              </Button>
            )}
            {/* Different keys force React to create a new <button> rather than
                turn this one into type="submit". Otherwise, in real browsers,
                the click on Next re-renders before the browser runs the click's
                default action, and that action then submits the form. */}
            {isLast ? (
              <Button key="submit" type="submit">
                Complete onboarding
              </Button>
            ) : (
              <Button key="next" onClick={() => void goNext()}>
                Next
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
