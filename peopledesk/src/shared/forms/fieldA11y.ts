/**
 * The accessibility attributes every form control needs: an id for its
 * <label>, aria-invalid when it has an error, and aria-describedby pointing at
 * the hint and error text so screen readers announce them with the field.
 */
export function fieldA11y(id: string, error: string | undefined, hasHint = false) {
  const describedBy = [hasHint ? `${id}-hint` : null, error === undefined ? null : `${id}-error`]
    .filter((part): part is string => part !== null)
    .join(' ');
  return {
    id,
    'aria-invalid': error !== undefined,
    'aria-describedby': describedBy === '' ? undefined : describedBy,
  };
}

export const INPUT_CLASS =
  'w-full rounded-md border border-slate-300 px-3 py-2 text-sm aria-invalid:border-red-500';
