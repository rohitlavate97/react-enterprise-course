import { describe, expect, it } from 'vitest';
import { availableToSpend, type Account, type AccountId } from '@/domain/account';
import { parseMoney, toDecimalString } from '@/domain/money';

const base = {
  id: 'acc-1' as AccountId,
  name: 'Test',
  maskedNumber: '•••• 0001',
  currency: 'INR' as const,
};

describe('availableToSpend', () => {
  it.each<[Account, string]>([
    [
      { ...base, kind: 'savings', balance: parseMoney('1000', 'INR'), interestRatePercent: '3.5' },
      '1000.00',
    ],
    [
      {
        ...base,
        kind: 'current',
        balance: parseMoney('-12500', 'INR'),
        overdraftLimit: parseMoney('50000', 'INR'),
      },
      '37500.00',
    ],
    [
      {
        ...base,
        kind: 'creditCard',
        balance: parseMoney('-23419.40', 'INR'),
        creditLimit: parseMoney('200000', 'INR'),
        paymentDueDate: '2027-01-05',
      },
      '176580.60',
    ],
  ])('%#: computes per kind', (account, expected) => {
    expect(toDecimalString(availableToSpend(account))).toBe(expected);
  });
});
