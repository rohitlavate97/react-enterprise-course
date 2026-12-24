import { isLocale, type Locale } from '@/shared/i18n/i18n';

/** The saved language, validated; null if none, invalid, or storage is blocked. */
export function readStoredLocale(storageKey: string | null): Locale | null {
  if (storageKey === null) return null;
  try {
    const stored = window.localStorage.getItem(storageKey);
    return isLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}
