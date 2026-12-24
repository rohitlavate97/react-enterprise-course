import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  isNegative,
  addMoney,
  compareMoney,
  formatMoney,
  MoneyError,
  moneyFromMinor,
  parseMoney,
  subtractMoney,
  sumMoney,
  toDecimalString,
  type Currency,
  type Money,
} from '@/domain/money';

describe('Money', () => {
  it('parses decimal strings into exact minor units', () => {
    expect(parseMoney('1250.5', 'INR').minor).toBe(125050n);
    expect(parseMoney('-30', 'INR').minor).toBe(-3000n);
    expect(parseMoney('0.07', 'USD').minor).toBe(7n);
  });

  it.each(['12.345', '1e3', '12,50', '', 'abc', '1.2.3'])('rejects "%s"', (input) => {
    expect(() => parseMoney(input, 'INR')).toThrow(MoneyError);
  });

  it('adds exactly, unlike floats', () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    const total = addMoney(parseMoney('0.10', 'INR'), parseMoney('0.20', 'INR'));
    expect(toDecimalString(total)).toBe('0.30');
  });

  it('sums, subtracts, compares and keeps signs in decimal strings', () => {
    const items = ['1250.50', '99.99', '-0.49'].map((amount) => parseMoney(amount, 'INR'));
    expect(toDecimalString(sumMoney(items, 'INR'))).toBe('1350.00');
    expect(toDecimalString(subtractMoney(parseMoney('5', 'INR'), parseMoney('5.05', 'INR')))).toBe(
      '-0.05',
    );
    expect(compareMoney(parseMoney('1', 'USD'), parseMoney('0.99', 'USD'))).toBe(1);
  });

  it('formats for India (lakh grouping) and the US', () => {
    expect(formatMoney(parseMoney('1234567.5', 'INR'))).toBe('₹12,34,567.50');
    expect(formatMoney(parseMoney('1520.1', 'USD'), 'en-US')).toBe('$1,520.10');
    expect(formatMoney(parseMoney('-23419.4', 'INR'))).toBe('-₹23,419.40');
    // Larger than Number.MAX_SAFE_INTEGER paise: still exact, because Intl formats the string.
    expect(formatMoney(moneyFromMinor(9_007_199_254_740_993n, 'INR'))).toBe(
      '₹9,00,71,99,25,47,409.93',
    );
  });

  it('refuses to mix currencies at run time when the types cannot tell', () => {
    const fromApi: Money[] = [parseMoney('1', 'INR'), parseMoney('1', 'USD')];
    const [inr, usd] = fromApi as [Money, Money];
    expect(() => addMoney(inr, usd)).toThrow('Cannot combine INR with USD');
  });
});

describe('Money types (checked by tsc, not at run time)', () => {
  it('carries the currency in the type', () => {
    const inr = parseMoney('10', 'INR');
    const usd = parseMoney('10', 'USD');
    expectTypeOf(inr).toEqualTypeOf<Money<'INR'>>();
    expectTypeOf(addMoney(inr, inr)).toEqualTypeOf<Money<'INR'>>();
    // @ts-expect-error – INR and USD cannot be added (NoInfer keeps C = 'INR')
    expect(() => addMoney(inr, usd)).toThrow();
    expectTypeOf<Money['currency']>().toEqualTypeOf<Currency>();
  });

  it('cannot be faked with an object literal', () => {
    // @ts-expect-error – the brand is a unique symbol only money.ts can satisfy
    const fake: Money<'INR'> = { minor: 100n, currency: 'INR' };
    expect(fake.minor).toBe(100n);
  });
  it('tells whether an amount is below zero', () => {
    expect(isNegative(parseMoney('-0.01', 'INR'))).toBe(true);
    expect(isNegative(parseMoney('0.00', 'INR'))).toBe(false);
  });
});
