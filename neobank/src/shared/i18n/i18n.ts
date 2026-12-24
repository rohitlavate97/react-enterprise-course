import i18next, { type i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { enIN } from '@/shared/i18n/locales/en-IN';
import type { DeepPartial, Messages } from '@/shared/i18n/messages';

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

type Resources = Messages | DeepPartial<Messages>;

/**
 * Only en-IN (the default and the fallback) is in the main bundle. Other
 * languages are separate chunks, loaded when chosen: most customers never
 * download the Hindi or US-English text.
 */
const LOADERS: Record<Exclude<Locale, 'en-IN'>, () => Promise<Resources>> = {
  'en-US': async () => (await import('@/shared/i18n/locales/en-US')).enUS,
  'hi-IN': async () => (await import('@/shared/i18n/locales/hi-IN')).hiIN,
};

export async function loadMessages(locale: Locale): Promise<Resources> {
  return locale === 'en-IN' ? enIN : LOADERS[locale]();
}

/** Makes sure a language's messages are in the instance before switching to it. */
export async function ensureLocale(i18n: i18n, locale: Locale): Promise<void> {
  if (i18n.hasResourceBundle(locale, 'translation')) return;
  i18n.addResourceBundle(locale, 'translation', await loadMessages(locale));
}

/**
 * One i18next instance per app (and per test), not the global singleton, so
 * tests cannot leak a language into each other. `preloaded` carries messages
 * loaded before the first render (main.tsx loads the saved language first,
 * so a Hindi user never sees an English flash).
 */
export function createI18n(
  locale: Locale,
  preloaded: Partial<Record<Locale, Resources>> = {},
): i18n {
  const instance = i18next.createInstance();
  const resources: Record<string, { translation: Resources }> = {
    'en-IN': { translation: enIN },
  };
  for (const [lng, messages] of Object.entries(preloaded)) {
    resources[lng] = { translation: messages };
  }
  void instance.use(initReactI18next).init({
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: LOCALES,
    resources,
    // React escapes everything it renders, so i18next must not escape twice.
    interpolation: { escapeValue: false },
    // Resources are in memory: initialise synchronously, no loading flash.
    initAsync: false,
    returnNull: false,
  });
  return instance;
}
