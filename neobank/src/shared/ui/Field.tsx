import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cn } from '@/shared/ui/cn';

interface FieldChrome {
  label: ReactNode;
  /** Help shown under the label, e.g. format rules. */
  hint?: ReactNode;
  /** Validation message. Its presence sets aria-invalid. */
  error?: string | undefined;
}

const CONTROL =
  'w-full rounded-lg border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-muted ' +
  'border-line-strong aria-invalid:border-negative';

/**
 * Label, hint, control and error, wired together: the label names the control
 * (htmlFor/id), and the hint and error describe it (aria-describedby), so a
 * screen reader reads "Amount, edit text, invalid entry, Enter more than zero,
 * Up to two decimal places". The ids come from useId, so they are unique even
 * with the same field rendered twice.
 */
function useFieldIds(hint: ReactNode, error: string | undefined) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  return { id, hintId, errorId, describedBy };
}

function Chrome({
  id,
  label,
  hint,
  hintId,
  error,
  errorId,
  children,
}: FieldChrome & {
  id: string;
  hintId: string | undefined;
  errorId: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-xs text-fg-muted">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={errorId} className="text-sm font-medium text-negative">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  className,
  ...input
}: FieldChrome & Omit<ComponentPropsWithRef<'input'>, 'id'>) {
  const ids = useFieldIds(hint, error);
  return (
    <Chrome label={label} hint={hint} error={error} {...ids}>
      <input
        id={ids.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(CONTROL, className)}
        {...input}
      />
    </Chrome>
  );
}

export function SelectField({
  label,
  hint,
  error,
  className,
  children,
  ...select
}: FieldChrome & Omit<ComponentPropsWithRef<'select'>, 'id'>) {
  const ids = useFieldIds(hint, error);
  return (
    <Chrome label={label} hint={hint} error={error} {...ids}>
      <select
        id={ids.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(CONTROL, className)}
        {...select}
      >
        {children}
      </select>
    </Chrome>
  );
}
