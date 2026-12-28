/**
 * Money in My-Ekart: integer paise in the app, a decimal string on the wire
 * ({ amount: "2999.00", currency: "INR" }, the course's API convention).
 * Integers are exact up to ₹90 trillion, far beyond any basket, and unlike
 * NeoBank's bigint they serialise to Client Components without help.
 */
export type Paise = number;

const DECIMAL = /^(-)?(\d+)(?:\.(\d{1,2}))?$/;

/** "2999.5" → 299950. Never goes through a float. */
export function parseAmount(amount: string): Paise {
  const match = DECIMAL.exec(amount);
  if (!match) throw new Error(`Not a decimal amount: ${amount}`);
  const [, sign, rupees = '0', fraction = ''] = match;
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, '0'));
  return sign ? -paise : paise;
}

/** 299950 → "2999.50" */
export function toAmount(paise: Paise): string {
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(paise);
  return `${sign}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

const wholeRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const withPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

/** 299900 → "₹2,999"; 299950 → "₹2,999.50" (Indian grouping: ₹1,49,999). */
export function formatPrice(paise: Paise): string {
  return paise % 100 === 0 ? wholeRupees.format(paise / 100) : withPaise.format(paise / 100);
}

/** Whole-percent discount from the list price (M.R.P.), or null when under 1%. */
export function discountPercent(price: Paise, mrp: Paise): number | null {
  if (mrp <= price) return null;
  const percent = Math.round(((mrp - price) / mrp) * 100);
  return percent >= 1 ? percent : null; // never show "0% off"
}
