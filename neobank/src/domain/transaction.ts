import type { AccountId } from '@/domain/account';
import { negate, type Money } from '@/domain/money';
import type { Brand } from '@/shared/types/brand';

export type TransactionId = Brand<string, 'TransactionId'>;
export type Direction = 'debit' | 'credit';
export type Category =
  'salary' | 'rent' | 'groceries' | 'utilities' | 'transfer' | 'cardPayment' | 'other';

interface TransactionBase {
  readonly id: TransactionId;
  readonly accountId: AccountId;
  readonly bookedAt: string;
  readonly description: string;
  readonly direction: Direction;
  /** Always positive; `direction` says which way it moved. */
  readonly amount: Money;
  readonly category: Category;
}

/**
 * A union on `status`: only a failed transaction HAS a failure reason, so
 * `tx.failureReason` compiles only after checking `tx.status === 'failed'`.
 * (The API's optional field allowed a reason on any status, or none on failure.)
 */
export type Transaction =
  | (TransactionBase & { readonly status: 'pending' })
  | (TransactionBase & { readonly status: 'posted' })
  | (TransactionBase & { readonly status: 'failed'; readonly failureReason: string });

export type TransactionStatus = Transaction['status'];

/** Debits as negative amounts: what a statement shows. */
export function signedAmount(tx: Transaction): Money {
  return tx.direction === 'debit' ? negate(tx.amount) : tx.amount;
}
