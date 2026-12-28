import { describe, expect, it } from 'vitest';
import { discountPercent, formatPrice, parseAmount, toAmount } from '@/shared/lib/money';

describe('money', () => {
  it('parses decimal strings without floats', () => {
    expect(parseAmount('2999.00')).toBe(299_900);
    expect(parseAmount('0.1')).toBe(10);
    expect(parseAmount('19.99')).toBe(1_999);
    expect(parseAmount('-49')).toBe(-4_900);
    expect(() => parseAmount('1.999')).toThrow();
    expect(() => parseAmount('1e3')).toThrow();
  });

  it('round-trips to the wire format', () => {
    for (const paise of [0, 5, 99, 100, 299_950, -4_900]) {
      expect(parseAmount(toAmount(paise))).toBe(paise);
    }
    expect(toAmount(299_950)).toBe('2999.50');
  });

  it('formats Indian rupees with lakh grouping', () => {
    expect(formatPrice(299_900)).toBe('₹2,999');
    expect(formatPrice(299_950)).toBe('₹2,999.50');
    expect(formatPrice(14_999_900)).toBe('₹1,49,999');
  });

  it('computes the discount from the M.R.P.', () => {
    expect(discountPercent(299_900, 359_900)).toBe(17);
    expect(discountPercent(299_900, 299_900)).toBeNull();
    expect(discountPercent(299_900, 300_000)).toBeNull(); // 0.03%: not "0% off"
  });
});
