/**
 * The same paise helpers as the storefront's src/shared/lib/money.ts. Two
 * copies of one module is the classic reason teams move to a monorepo with
 * shared packages (discussed in Phase 19); for two small apps, a copy with a
 * shared test is the cheaper choice.
 */
export type Paise = number;

const DECIMAL = /^(-)?(\d+)(?:\.(\d{1,2}))?$/;

export function parseAmount(amount: string): Paise {
  const match = DECIMAL.exec(amount);
  if (!match) throw new Error(`Not a decimal amount: ${amount}`);
  const [, sign, rupees = '0', fraction = ''] = match;
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, '0'));
  return sign ? -paise : paise;
}

export function toAmount(paise: Paise): string {
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(paise);
  return `${sign}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function formatPrice(paise: Paise): string {
  return inr.format(paise / 100);
}
