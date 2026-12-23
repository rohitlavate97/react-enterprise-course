import type { enIN } from '@/shared/i18n/locales/en-IN';

/**
 * Typed keys: t('tx.title') compiles, t('tx.titel') does not, and
 * interpolation names are checked against the English text.
 */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof enIN };
  }
}
