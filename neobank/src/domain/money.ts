export const CURRENCIES = ['INR', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Digits after the decimal point, per currency (ISO 4217). */
const MINOR_DIGITS = { INR: 2, USD: 2 } as const satisfies Record<Currency, number>;

declare const moneyBrand: unique symbol;

/**
 * An amount of money: an exact integer count of minor units (paise, cents)
 * as a bigint, never a float (0.1 + 0.2 !== 0.3). The currency is part of the
 * type: Money<'INR'> and Money<'USD'> do not mix. The brand means only the
 * functions in this module can create one, so every Money has been validated.
 */
export interface Money<C extends Currency = Currency> {
  readonly minor: bigint;
  readonly currency: C;
  readonly [moneyBrand]: true;
}

export class MoneyError extends Error {
  override name = 'MoneyError';
}

function create<C extends Currency>(minor: bigint, currency: C): Money<C> {
  // The one place a Money is constructed; the brand is a compile-time marker.
  return Object.freeze({ minor, currency }) as Money<C>;
}

const DECIMAL = /^(-)?(\d+)(?:\.(\d+))?$/;

/** "1250.5" / "1250.50" / "-30" → Money. Rejects floats, exponents and extra digits. */
export function parseMoney<C extends Currency>(amount: string, currency: C): Money<C> {
  const match = DECIMAL.exec(amount.trim());
  const digits = MINOR_DIGITS[currency];
  const [, sign, whole, fraction = ''] = match ?? [];
  if (whole === undefined || fraction.length > digits) {
    throw new MoneyError(`Not a valid ${currency} amount: "${amount}"`);
  }
  const minor = BigInt(whole + fraction.padEnd(digits, '0'));
  return create(sign === '-' ? -minor : minor, currency);
}

export function moneyFromMinor<C extends Currency>(minor: bigint, currency: C): Money<C> {
  return create(minor, currency);
}

export function zero<C extends Currency>(currency: C): Money<C> {
  return create(0n, currency);
}

function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new MoneyError(`Cannot combine ${a.currency} with ${b.currency}`);
  }
}

/**
 * NoInfer: C is inferred from `a` only. addMoney(inr, usd) is then a compile
 * error instead of C widening to 'INR' | 'USD'. When the currencies are only
 * known at run time (Money<Currency>), the run-time check still protects.
 */
export function addMoney<C extends Currency>(a: Money<C>, b: Money<NoInfer<C>>): Money<C> {
  assertSameCurrency(a, b);
  return create(a.minor + b.minor, a.currency);
}

export function subtractMoney<C extends Currency>(a: Money<C>, b: Money<NoInfer<C>>): Money<C> {
  assertSameCurrency(a, b);
  return create(a.minor - b.minor, a.currency);
}

export function negate<C extends Currency>(m: Money<C>): Money<C> {
  return create(-m.minor, m.currency);
}

export function sumMoney<C extends Currency>(items: readonly Money<C>[], currency: C): Money<C> {
  return items.reduce<Money<C>>((total, item) => addMoney(total, item), zero(currency));
}

/**
 * True below zero. Components use this instead of `money.minor < 0n`:
 * React Compiler 1.0 cannot compile a component that contains a BigInt
 * literal (a Phase 16 finding), so bigint arithmetic stays in the domain.
 */
export function isNegative(m: Money): boolean {
  return m.minor < 0n;
}

export function compareMoney<C extends Currency>(a: Money<C>, b: Money<NoInfer<C>>): -1 | 0 | 1 {
  assertSameCurrency(a, b);
  return a.minor === b.minor ? 0 : a.minor < b.minor ? -1 : 1;
}

/** Exact decimal string, e.g. "-1250.50": what the API sends and Intl formats. */
export function toDecimalString(m: Money): `${number}` {
  const digits = MINOR_DIGITS[m.currency];
  const absolute = (m.minor < 0n ? -m.minor : m.minor).toString().padStart(digits + 1, '0');
  const whole = absolute.slice(0, -digits);
  const fraction = absolute.slice(-digits);
  return `${m.minor < 0n ? '-' : ''}${whole}.${fraction}` as `${number}`;
}

/**
 * Locale-aware display. Intl.NumberFormat formats decimal STRINGS exactly
 * (no float conversion). en-IN groups in lakhs and crores: ₹12,34,567.00.
 */
export function formatMoney(
  m: Money,
  locale = 'en-IN',
  options?: { signDisplay?: 'auto' | 'always' | 'exceptZero' },
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: m.currency,
    ...options,
  }).format(toDecimalString(m));
}
