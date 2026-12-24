import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { getFormatters } from '@/shared/format/formatters';
import { createI18n, ensureLocale, LOCALE_STORAGE_KEY, type Locale } from '@/shared/i18n/i18n';
import { LocaleContext } from '@/shared/i18n/LocaleContext';
import { readStoredLocale } from '@/shared/i18n/storedLocale';

interface LocaleProviderProps {
  children: ReactNode;
  defaultLocale?: Locale;
  /** localStorage key, or null to disable persistence (Storybook, tests). */
  storageKey?: string | null;
  /** Messages already loaded for the starting language (see main.tsx). */
  preloaded?: Parameters<typeof createI18n>[1];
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
  preloaded,
}: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(
    () => readStoredLocale(storageKey) ?? defaultLocale,
  );
  const [i18n] = useState(() => createI18n(locale, preloaded));
  // Load a language's messages first, then switch: the page never shows
  // missing keys, it stays in the old language for the few milliseconds
  // the chunk takes.
  const [setLocale] = useState(() => (next: Locale) => {
    void ensureLocale(i18n, next).then(() => {
      setLocaleState(next);
    });
  });

  useEffect(() => {
    // Covers a starting language that was not preloaded (tests, Storybook).
    void ensureLocale(i18n, locale).then(() => i18n.changeLanguage(locale));
    document.documentElement.lang = locale;
    if (storageKey === null) return;
    try {
      window.localStorage.setItem(storageKey, locale);
    } catch {
      // Not saving a preference is not worth breaking the app for.
    }
  }, [i18n, locale, storageKey]);

  const value = useMemo(
    () => ({ locale, setLocale, formatters: getFormatters(locale) }),
    [locale, setLocale],
  );

  return (
    <I18nextProvider i18n={i18n}>
      <LocaleContext value={value}>{children}</LocaleContext>
    </I18nextProvider>
  );
}
