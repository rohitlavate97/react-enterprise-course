import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Joins class names (clsx: strings, arrays, `{ 'class': condition }`) and lets a
 * later Tailwind utility win over an earlier one in the same group
 * (tailwind-merge): cn('px-4', 'px-2') → 'px-2'. Components put their defaults
 * first and the caller's `className` last, so callers can override.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
