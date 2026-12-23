import { createContext, use } from 'react';
import type { Formatters } from '@/shared/format/formatters';
import type { Locale } from '@/shared/i18n/i18n';

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  formatters: Formatters;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);

export function useLocale(): LocaleContextValue {
  const value = use(LocaleContext);
  if (value === null) throw new Error('useLocale must be used inside <LocaleProvider>.');
  return value;
}

/** Money, dates and numbers in the current locale. */
export function useFormatters(): Formatters {
  return useLocale().formatters;
}
