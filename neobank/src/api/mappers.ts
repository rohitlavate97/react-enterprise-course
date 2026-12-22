import type { AccountDto, TransactionDto } from '@/api/schemas';
import type { Account, AccountId } from '@/domain/account';
import { parseMoney } from '@/domain/money';
import type { Category, Transaction, TransactionId } from '@/domain/transaction';
import { assertNever } from '@/shared/assert';

/**
 * The anti-corruption layer: API shapes (UPPER_CASE enums, decimal strings,
 * optional fields) become domain types (branded ids, Money, unions). The rest
 * of the app never sees a DTO.
 */
export function toAccount(dto: AccountDto): Account {
  const base = {
    id: dto.id as AccountId, // the one place a string becomes an AccountId
    name: dto.name,
    maskedNumber: dto.maskedNumber,
    currency: dto.currency,
    balance: parseMoney(dto.balance.amount, dto.balance.currency),
  };
  switch (dto.type) {
    case 'SAVINGS':
      return { ...base, kind: 'savings', interestRatePercent: dto.interestRatePercent };
    case 'CURRENT':
      return {
        ...base,
        kind: 'current',
        overdraftLimit: parseMoney(dto.overdraftLimit.amount, dto.overdraftLimit.currency),
      };
    case 'CREDIT_CARD':
      return {
        ...base,
        kind: 'creditCard',
        creditLimit: parseMoney(dto.creditLimit.amount, dto.creditLimit.currency),
        paymentDueDate: dto.paymentDueDate,
      };
    default:
      return assertNever(dto, 'Unknown account type');
  }
}

/** Exhaustive by construction: a new API category without an entry is a compile error. */
const CATEGORIES = {
  SALARY: 'salary',
  RENT: 'rent',
  GROCERIES: 'groceries',
  UTILITIES: 'utilities',
  TRANSFER: 'transfer',
  CARD_PAYMENT: 'cardPayment',
  OTHER: 'other',
} as const satisfies Record<TransactionDto['category'], Category>;

export function toTransaction(dto: TransactionDto): Transaction {
  const base = {
    id: dto.id as TransactionId,
    accountId: dto.accountId as AccountId,
    bookedAt: dto.bookedAt,
    description: dto.description,
    direction: dto.direction === 'DEBIT' ? ('debit' as const) : ('credit' as const),
    amount: parseMoney(dto.amount.amount, dto.amount.currency),
    category: CATEGORIES[dto.category],
  };
  switch (dto.status) {
    case 'PENDING':
      return { ...base, status: 'pending' };
    case 'POSTED':
      return { ...base, status: 'posted' };
    case 'FAILED':
      // The contract makes the reason optional; the domain requires one.
      return { ...base, status: 'failed', failureReason: dto.failureReason ?? 'No reason given' };
    default:
      return assertNever(dto.status, 'Unknown transaction status');
  }
}
