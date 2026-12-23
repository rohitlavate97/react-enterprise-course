import i18next, { type i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { enIN } from '@/shared/i18n/locales/en-IN';
import { enUS } from '@/shared/i18n/locales/en-US';
import { hiIN } from '@/shared/i18n/locales/hi-IN';

export const LOCALES = ['en-IN', 'en-US', 'hi-IN'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en-IN';
/** Also read by the inline script in index.html. */
export const LOCALE_STORAGE_KEY = 'neobank:locale';

/** Shown in the language picker in their own language, never translated. */
export const LOCALE_NAMES: Record<Locale, string> = {
  'en-IN': 'English (India)',
  'en-US': 'English (US)',
  'hi-IN': 'हिन्दी (भारत)',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/**
 * One i18next instance per app (and per test), not the global singleton, so
 * tests cannot leak a language into each other. All three languages are
 * bundled (about 9 kB of text); a larger app would lazy-load them with
 * i18next-resources-to-backend or an HTTP backend.
 */
export function createI18n(locale: Locale): i18n {
  const instance = i18next.createInstance();
  void instance.use(initReactI18next).init({
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: LOCALES,
    resources: {
      'en-IN': { translation: enIN },
      'en-US': { translation: enUS },
      'hi-IN': { translation: hiIN },
    },
    // React escapes everything it renders, so i18next must not escape twice.
    interpolation: { escapeValue: false },
    // Resources are bundled: initialise synchronously, no loading flash.
    initAsync: false,
    returnNull: false,
  });
  return instance;
}
