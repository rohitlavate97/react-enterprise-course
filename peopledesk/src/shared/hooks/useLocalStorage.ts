import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

function read<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    // Storage is outside our control (old versions, other tabs, users editing
    // DevTools), so validate instead of trusting it.
    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback; // unreadable JSON, storage disabled, private mode quotas…
  }
}

/**
 * useState that is persisted to localStorage and kept in sync across tabs.
 * Only for small, non-sensitive UI preferences (sort order, panel sizes).
 * Never store tokens or personal data here: any script on the page can read it.
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => read(key, fallback, isValid));

  // Synchronise React state → external system (localStorage).
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Quota exceeded or storage disabled: the preference simply isn't saved.
    }
  }, [key, value]);

  // Synchronise external system → React state, when another tab changes it.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === key) {
        setValue(read(key, fallback, isValid));
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [key, fallback, isValid]);

  return [value, setValue];
}
