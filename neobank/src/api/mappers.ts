import type {
  AccountDto,
  BeneficiaryDto,
  InsightsDto,
  TransactionDto,
  TransferDto,
} from '@/api/schemas';
import type { Account, AccountId } from '@/domain/account';
import type { Beneficiary, BeneficiaryId } from '@/domain/beneficiary';
import type { AccountInsights, MonthKey } from '@/domain/insights';
import { parseMoney, type Money } from '@/domain/money';
import type { Category, Transaction, TransactionId } from '@/domain/transaction';
import type { Transfer, TransferId } from '@/domain/transfer';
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

export function toCategory(category: TransactionDto['category']): Category {
  return CATEGORIES[category];
}

function money(dto: { amount: string; currency: Money['currency'] }): Money {
  return parseMoney(dto.amount, dto.currency);
}

export function toTransaction(dto: TransactionDto): Transaction {
  const base = {
    id: dto.id as TransactionId,
    accountId: dto.accountId as AccountId,
    bookedAt: dto.bookedAt,
    description: dto.description,
    direction: dto.direction === 'DEBIT' ? ('debit' as const) : ('credit' as const),
    amount: parseMoney(dto.amount.amount, dto.amount.currency),
    category: toCategory(dto.category),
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

export function toInsights(dto: InsightsDto): AccountInsights {
  return {
    accountId: dto.accountId as AccountId,
    currency: dto.currency,
    monthly: dto.monthly.map((m) => ({
      month: m.month as MonthKey, // the schema checked the YYYY-MM pattern
      moneyIn: money(m.moneyIn),
      moneyOut: money(m.moneyOut),
    })),
    byCategory: dto.byCategory.map((c) => ({
      category: toCategory(c.category),
      total: money(c.total),
    })),
  };
}

export function toBeneficiary(dto: BeneficiaryDto): Beneficiary {
  return { ...dto, id: dto.id as BeneficiaryId };
}

const TRANSFER_STATUSES = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const satisfies Record<TransferDto['status'], Transfer['status']>;

export function toTransfer(dto: TransferDto): Transfer {
  return {
    id: dto.id as TransferId,
    status: TRANSFER_STATUSES[dto.status],
    fromAccountId: dto.fromAccountId as AccountId,
    beneficiaryId: dto.beneficiaryId as BeneficiaryId,
    amount: money(dto.amount),
    createdAt: dto.createdAt,
    ...(dto.reference !== undefined && { reference: dto.reference }),
  };
}
