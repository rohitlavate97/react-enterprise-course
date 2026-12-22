import { describe, expect, expectTypeOf, it } from 'vitest';
import { toAccount, toTransaction } from '@/api/mappers';
import type { AccountId } from '@/domain/account';
import { toDecimalString } from '@/domain/money';
import type { TransactionId } from '@/domain/transaction';
import { ACCOUNTS, db } from '@/mocks/data';

describe('API → domain mappers', () => {
  it('maps every account type to its domain variant', () => {
    const kinds = ACCOUNTS.map(toAccount).map((account) => account.kind);
    expect(kinds).toEqual(['savings', 'current', 'creditCard', 'savings']);
    const [, , cardDto] = ACCOUNTS;
    if (!cardDto) throw new Error('seed data changed');
    const card = toAccount(cardDto);
    expect(card.kind === 'creditCard' && toDecimalString(card.creditLimit)).toBe('200000.00');
  });

  it('guarantees a failure reason on failed transactions', () => {
    const failed = db.transactions.find((tx) => tx.status === 'FAILED');
    if (!failed) throw new Error('seed data changed');
    const withoutReason = { ...failed };
    delete withoutReason.failureReason; // allowed: the field is optional
    const tx = toTransaction(withoutReason);
    expect(tx.status).toBe('failed');
    expect(tx.status === 'failed' && tx.failureReason).toBe('No reason given');
  });

  it('brands ids so they cannot be mixed up', () => {
    const [first] = db.transactions;
    if (!first) throw new Error('seed data changed');
    const tx = toTransaction(first);
    expectTypeOf(tx.id).toEqualTypeOf<TransactionId>();
    expectTypeOf(tx.accountId).toEqualTypeOf<AccountId>();
    // @ts-expect-error – a TransactionId is not an AccountId, though both are strings
    const wrong: AccountId = tx.id;
    // @ts-expect-error – nor is a plain string
    const alsoWrong: AccountId = 'acc-1001';
    expect([wrong, alsoWrong]).toHaveLength(2);
  });
});
