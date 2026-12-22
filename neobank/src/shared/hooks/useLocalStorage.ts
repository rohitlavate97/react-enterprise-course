import { useCallback, useState } from 'react';
import type { z } from 'zod';

function read<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback; // storage blocked or corrupt JSON
  }
}

/**
 * A typed localStorage value. T comes from the Zod schema, so the stored data
 * is VALIDATED on the way in: an old, edited or corrupt entry falls back
 * instead of flowing into the app as `any` from JSON.parse.
 */
export function useLocalStorage<T>(
  key: string,
  schema: z.ZodType<T>,
  fallback: T,
): readonly [T, (next: T) => void] {
  const [value, setValue] = useState(() => read(key, schema, fallback));
  const update = useCallback(
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage unavailable: the value still works for this session.
      }
    },
    [key],
  );
  return [value, update] as const;
}
