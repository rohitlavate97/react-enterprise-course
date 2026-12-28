import { describe, expect, it } from 'vitest';
import { formatPrice, parseAmount, toAmount } from './money';

describe('money', () => {
  it.each([
    ['2999.00', 299_900],
    ['0.5', 50],
    ['-12.34', -1234],
  ])('parses %s', (amount, paise) => {
    expect(parseAmount(amount)).toBe(paise);
    expect(parseAmount(toAmount(paise))).toBe(paise);
  });
  it('rejects bad input', () => {
    expect(() => parseAmount('1.234')).toThrow();
  });
  it('formats rupees', () => {
    expect(formatPrice(299_900)).toBe('₹2,999.00');
  });
});
