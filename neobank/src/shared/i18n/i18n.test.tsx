import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useTranslation } from 'react-i18next';
import { describe, expect, it } from 'vitest';
import { createI18n, ensureLocale, loadMessages, LOCALE_STORAGE_KEY } from '@/shared/i18n/i18n';
import { useLocale } from '@/shared/i18n/LocaleContext';
import { LocaleProvider } from '@/shared/i18n/LocaleProvider';
import { enIN } from '@/shared/i18n/locales/en-IN';
import { hiIN } from '@/shared/i18n/locales/hi-IN';

/** Every leaf key, e.g. "tx.col.amount". */
function keys(value: object, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'string' ? [`${prefix}${key}`] : keys(child as object, `${prefix}${key}.`),
  );
}

/** Interpolation names in a message: "Send {{amount}}" → ["amount"]. */
const placeholders = (text: string) => [...text.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort();

describe('i18n', () => {
  it('has every English key in Hindi, with the same placeholders', () => {
    expect(keys(hiIN)).toEqual(keys(enIN));
    const lookup = (root: object, path: string) =>
      path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], root);
    for (const key of keys(enIN)) {
      expect(placeholders(lookup(hiIN, key) as string), key).toEqual(
        placeholders(lookup(enIN, key) as string),
      );
    }
  });

  it('loads other languages on demand, and falls back to en-IN', async () => {
    const lazy = createI18n('en-IN');
    expect(lazy.hasResourceBundle('hi-IN', 'translation')).toBe(false); // not bundled
    await ensureLocale(lazy, 'hi-IN');
    expect(lazy.hasResourceBundle('hi-IN', 'translation')).toBe(true);

    const us = createI18n('en-US', { 'en-US': await loadMessages('en-US') });
    expect(us.t('account.kind.current')).toBe('Checking account');
    expect(us.t('account.kind.savings')).toBe('Savings');
    expect(us.t('overview.accountCount', { count: 1 })).toBe('1 account');
    expect(us.t('overview.accountCount', { count: 4 })).toBe('4 accounts');
    const hi = createI18n('hi-IN', { 'hi-IN': await loadMessages('hi-IN') });
    expect(hi.t('overview.accountCount', { count: 4 })).toBe('4 खाते');
    // {{count, number}}: Intl formatting inside messages.
    expect(us.t('explorer.count', { count: 10_000 })).toBe('10,000 matching transactions');
    expect(lazy.t('explorer.count', { count: 1_00_000 })).toBe('1,00,000 matching transactions');
  });

  it('type-checks keys', () => {
    const { t } = createI18n('en-IN');
    expect(t('tx.title')).toBe('Transactions');
    // @ts-expect-error: a misspelt key does not compile
    expect(t('tx.titel')).toBe('tx.titel');
  });

  it('switches language, <html lang> and storage together', async () => {
    function Probe() {
      const { t } = useTranslation();
      const { locale, setLocale, formatters } = useLocale();
      return (
        <>
          <p>{t('tx.title')}</p>
          <p>{formatters.date('2026-12-21T09:30:00Z')}</p>
          <button
            type="button"
            onClick={() => {
              setLocale(locale === 'en-IN' ? 'hi-IN' : 'en-IN');
            }}
          >
            switch
          </button>
        </>
      );
    }
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    );
    expect(screen.getByText('Transactions')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en-IN');
    await userEvent.click(screen.getByRole('button', { name: 'switch' }));
    expect(await screen.findByText('लेन-देन')).toBeInTheDocument();
    expect(screen.getByText('21 दिस॰ 2026')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('hi-IN');
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('hi-IN');
  });
});
