import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { getFormatters } from '@/shared/format/formatters';
import { createI18n, isLocale, LOCALE_STORAGE_KEY, type Locale } from '@/shared/i18n/i18n';
import { LocaleContext } from '@/shared/i18n/LocaleContext';

function readStoredLocale(storageKey: string | null): Locale | null {
  if (storageKey === null) return null;
  try {
    const stored = window.localStorage.getItem(storageKey);
    return isLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

interface LocaleProviderProps {
  children: ReactNode;
  defaultLocale?: Locale;
  /** localStorage key, or null to disable persistence (Storybook, tests). */
  storageKey?: string | null;
}

/**
 * Owns the locale: the i18next instance (words), the Intl formatters
 * (numbers, money, dates) and <html lang> (screen-reader pronunciation,
 * hyphenation, font selection) all follow ONE value.
 */
export function LocaleProvider({
  children,
  defaultLocale = 'en-IN',
  storageKey = LOCALE_STORAGE_KEY,
}: LocaleProviderProps) {
  const [locale, setLocale] = useState<Locale>(() => readStoredLocale(storageKey) ?? defaultLocale);
  const [i18n] = useState(() => createI18n(locale));

  useEffect(() => {
    void i18n.changeLanguage(locale);
    document.documentElement.lang = locale;
    if (storageKey === null) return;
    try {
      window.localStorage.setItem(storageKey, locale);
    } catch {
      // Not saving a preference is not worth breaking the app for.
    }
  }, [i18n, locale, storageKey]);

  const value = useMemo(() => ({ locale, setLocale, formatters: getFormatters(locale) }), [locale]);

  return (
    <I18nextProvider i18n={i18n}>
      <LocaleContext value={value}>{children}</LocaleContext>
    </I18nextProvider>
  );
}
