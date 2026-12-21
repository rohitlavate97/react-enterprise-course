import type { Ref } from 'react';

/**
 * Write a DOM node into a ref received as a prop, whichever form it takes:
 * a callback ref, a ref object from useRef, or nothing.
 */
export function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}
