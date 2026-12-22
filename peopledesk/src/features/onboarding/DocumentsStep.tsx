import { Controller, useFieldArray, useFormContext, useFormState, useWatch } from 'react-hook-form';
import { MAX_CONTACTS, type OnboardingInput } from '@/features/onboarding/onboardingSchema';
import { Button } from '@/shared/components/Button';
import { FormField } from '@/shared/forms/FormField';
import { INPUT_CLASS, fieldA11y } from '@/shared/forms/fieldA11y';

const EMPTY_CONTACT = { name: '', relationship: '', phone: '' };

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${String(Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Step 3: emergency contacts (a field array) and the signed offer letter (a file). */
export function DocumentsStep() {
  const { register, control } = useFormContext<OnboardingInput>();
  const { errors } = useFormState({ control });
  // fields carry a stable generated `id`: use it as the key, never the index.
  const { fields, append, remove } = useFieldArray({ control, name: 'emergencyContacts' });
  const offerLetter = useWatch({ control, name: 'offerLetter' });
  const listError = errors.emergencyContacts?.root?.message ?? errors.emergencyContacts?.message;

  return (
    <div className="mt-4 space-y-6">
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">Emergency contacts</legend>
        {listError !== undefined && (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {listError}
          </p>
        )}
        <ul className="mt-3 space-y-4">
          {fields.map((field, index) => {
            const rowErrors = errors.emergencyContacts?.[index];
            const label = `contact ${String(index + 1)}`;
            const id = (name: string) => `contact-${String(index)}-${name}`;
            return (
              <li
                key={field.id}
                aria-label={`Emergency ${label}`}
                className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-start"
              >
                <FormField id={id('name')} label="Name" error={rowErrors?.name?.message}>
                  <input
                    {...fieldA11y(id('name'), rowErrors?.name?.message)}
                    {...register(`emergencyContacts.${index}.name`)}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField
                  id={id('relationship')}
                  label="Relationship"
                  error={rowErrors?.relationship?.message}
                >
                  <input
                    {...fieldA11y(id('relationship'), rowErrors?.relationship?.message)}
                    {...register(`emergencyContacts.${index}.relationship`)}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField id={id('phone')} label="Phone" error={rowErrors?.phone?.message}>
                  <input
                    {...fieldA11y(id('phone'), rowErrors?.phone?.message)}
                    {...register(`emergencyContacts.${index}.phone`)}
                    type="tel"
                    className={INPUT_CLASS}
                  />
                </FormField>
                <div className="sm:pt-6">
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label={`Remove ${label}`}
                    disabled={fields.length === 1}
                    onClick={() => {
                      remove(index);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
        {fields.length < MAX_CONTACTS && (
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => {
              // Focuses the new row's first field (RHF's default for append).
              append(EMPTY_CONTACT);
            }}
          >
            Add contact
          </Button>
        )}
      </fieldset>

      {/* File inputs are always uncontrolled: their value cannot be set from
          code. Controller stores the chosen File in the form instead. */}
      <Controller
        control={control}
        name="offerLetter"
        render={({ field: { name, ref, onBlur, onChange }, fieldState }) => (
          <FormField
            id="onboarding-offerLetter"
            label="Signed offer letter"
            hint="PDF, up to 2 MB."
            error={fieldState.error?.message}
          >
            <input
              {...fieldA11y('onboarding-offerLetter', fieldState.error?.message, true)}
              ref={ref}
              name={name}
              type="file"
              accept="application/pdf"
              onBlur={onBlur}
              onChange={(event) => {
                onChange(event.target.files?.[0]);
              }}
              className="text-sm"
            />
          </FormField>
        )}
      />
      {/* After Back/Next the input is new and empty, but the File is still in
          the form: say so, or users will think they must choose it again. */}
      {offerLetter instanceof File && (
        <p className="-mt-4 text-xs text-slate-600">
          Selected: {offerLetter.name} ({formatSize(offerLetter.size)})
        </p>
      )}
    </div>
  );
}
