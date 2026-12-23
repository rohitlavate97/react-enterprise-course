import type { DeepPartial, Messages } from '@/shared/i18n/messages';

/**
 * US English: only the strings that differ. Everything else falls back to
 * en-IN (fallbackLng). Number, currency and date FORMATS differ far more than
 * the words do, and those come from Intl, not from this file.
 */
export const enUS = {
  account: { kind: { current: 'Checking account' } },
} as const satisfies DeepPartial<Messages>;
