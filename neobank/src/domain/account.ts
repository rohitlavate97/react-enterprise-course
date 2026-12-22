import { addMoney, type Currency, type Money } from '@/domain/money';
import { assertNever } from '@/shared/assert';
import type { Brand } from '@/shared/types/brand';

export type AccountId = Brand<string, 'AccountId'>;

interface AccountBase {
  readonly id: AccountId;
  readonly name: string;
  readonly maskedNumber: string;
  readonly currency: Currency;
  /** For credit cards: negative when money is owed. */
  readonly balance: Money;
}

export interface SavingsAccount extends AccountBase {
  readonly kind: 'savings';
  readonly interestRatePercent: string;
}

export interface CurrentAccount extends AccountBase {
  readonly kind: 'current';
  readonly overdraftLimit: Money;
}

export interface CreditCardAccount extends AccountBase {
  readonly kind: 'creditCard';
  readonly creditLimit: Money;
  /** ISO date, e.g. "2027-01-05". */
  readonly paymentDueDate: string;
}

/** The domain model: a discriminated union on `kind`, each variant with its own fields. */
export type Account = SavingsAccount | CurrentAccount | CreditCardAccount;
export type AccountKind = Account['kind'];

export const ACCOUNT_KIND_LABELS = {
  savings: 'Savings account',
  current: 'Current account',
  creditCard: 'Credit card',
} as const satisfies Record<AccountKind, string>;

/**
 * What the customer can spend now. Each kind computes it differently; the
 * switch must handle every kind, or assertNever stops it compiling.
 */
export function availableToSpend(account: Account): Money {
  switch (account.kind) {
    case 'savings':
      return account.balance;
    case 'current':
      return addMoney(account.balance, account.overdraftLimit);
    case 'creditCard':
      return addMoney(account.creditLimit, account.balance); // balance is negative when owed
    default:
      return assertNever(account, 'Unknown account kind');
  }
}
