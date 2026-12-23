import type { MonthKey } from '@/domain/insights';
import { negate, toDecimalString, type Currency, type Money } from '@/domain/money';

/**
 * The bank's business time zone. Statement dates, "this month" and the
 * insights buckets are Indian calendar dates for every customer, wherever
 * their laptop is: 21 Dec 20:15 UTC is 22 Dec in Mumbai.
 */
export const BANK_TIME_ZONE = 'Asia/Kolkata';

export interface Formatters {
  readonly locale: string;
  /** ₹1,84,250.75 (en-IN) · ₹184,250.75 (en-US). The CURRENCY comes from the data. */
  money(m: Money): string;
  /** +₹95,000.00 / −₹2,346.50: for amounts that moved. */
  signedMoney(m: Money, direction: 'credit' | 'debit'): string;
  /** ₹1.8 Cr (en-IN) · ₹18M (en-US): chart axes only, never a balance. */
  compactMoney(m: Money): string;
  /** 22 Dec 2026 (en-IN) · Dec 22, 2026 (en-US) */
  date(isoDateOrDateTime: string): string;
  /** 22 Dec 2026, 1:45 am */
  dateTime(iso: string): string;
  /** "2026-11" → Nov 2026 */
  month(key: MonthKey, style?: 'short' | 'long'): string;
  /** "3.50" (a percentage as a decimal string) → 3.5% */
  percent(decimal: string): string;
  number(n: number): string;
  /** 2.4 MB, 812 kB: decimal units, like operating systems show them. */
  fileSize(bytes: number): string;
}

const cache = new Map<string, Formatters>();

/**
 * Intl formatters are relatively expensive to construct and immutable, so
 * they are built once per locale (and per currency, lazily) and reused.
 */
export function getFormatters(locale: string, timeZone = BANK_TIME_ZONE): Formatters {
  const key = `${locale}|${timeZone}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const currencyFormats = new Map<string, Intl.NumberFormat>();
  function currencyFormat(
    currency: Currency,
    variant: 'plain' | 'signed' | 'compact',
  ): Intl.NumberFormat {
    const id = `${currency}|${variant}`;
    let format = currencyFormats.get(id);
    if (!format) {
      format = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        ...(variant === 'signed' && { signDisplay: 'always' }),
        ...(variant === 'compact' && { notation: 'compact', maximumFractionDigits: 1 }),
      });
      currencyFormats.set(id, format);
    }
    return format;
  }

  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone });
  const dateOnlyFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const dateTimeFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  });
  const monthFormats = {
    short: new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }),
    long: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }),
  };
  const percentFormat = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 2,
  });
  const numberFormat = new Intl.NumberFormat(locale);
  const sizeFormats = (['byte', 'kilobyte', 'megabyte'] as const).map(
    (unit) => new Intl.NumberFormat(locale, { style: 'unit', unit, maximumFractionDigits: 1 }),
  );

  const formatters: Formatters = {
    locale,
    // Intl.NumberFormat accepts a decimal STRING and formats it exactly: the
    // bigint-backed Money never passes through a float on its way to the screen.
    money: (m) => currencyFormat(m.currency, 'plain').format(toDecimalString(m)),
    signedMoney: (m, direction) =>
      currencyFormat(m.currency, 'signed').format(
        toDecimalString(direction === 'debit' ? negate(m) : m),
      ),
    compactMoney: (m) => currencyFormat(m.currency, 'compact').format(toDecimalString(m)),
    date: (value) =>
      // A plain date ("2027-01-05", a due date) has no time zone: format it as
      // written. Converting it through Asia/Kolkata or a US zone could shift
      // the day.
      /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? dateOnlyFormat.format(new Date(`${value}T00:00:00Z`))
        : dateFormat.format(new Date(value)),
    dateTime: (iso) => dateTimeFormat.format(new Date(iso)),
    month: (key, style = 'short') => {
      const [year = 1970, month = 1] = key.split('-').map(Number);
      return monthFormats[style].format(new Date(Date.UTC(year, month - 1, 15)));
    },
    percent: (decimal) => percentFormat.format(Number(decimal) / 100),
    number: (n) => numberFormat.format(n),
    fileSize: (bytes) => {
      const index = bytes < 1000 ? 0 : bytes < 1_000_000 ? 1 : 2;
      return sizeFormats[index]?.format(bytes / 1000 ** index) ?? `${String(bytes)} B`;
    },
  };
  cache.set(key, formatters);
  return formatters;
}
