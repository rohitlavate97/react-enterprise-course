import { useState } from 'react';

interface ControllableStateOptions<T> {
  /** Controlled value. When defined, the parent owns the state. */
  value?: T | undefined;
  /** Initial value when uncontrolled. */
  defaultValue: T;
  onChange?: ((value: T) => void) | undefined;
}

/**
 * Lets a component be either controlled (`value` + `onChange`, like
 * <input value>) or uncontrolled (`defaultValue`, like <input defaultValue>).
 * Reusable components should support both: simple callers pass a default,
 * callers who need the value (URL, analytics, validation) control it.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: ControllableStateOptions<T>): [T, (next: T) => void] {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  function setValue(next: T) {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  }

  return [current, setValue];
}
