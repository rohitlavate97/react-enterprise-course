import type { AccountId } from '@/domain/account';
import type { Currency, Money } from '@/domain/money';
import type { Category } from '@/domain/transaction';

/** "2026-11": a calendar month in the bank's time zone. */
export type MonthKey = `${number}-${number}`;

export interface MonthlyFlow {
  readonly month: MonthKey;
  readonly moneyIn: Money;
  readonly moneyOut: Money;
}

export interface CategorySpend {
  readonly category: Category;
  readonly total: Money;
}

export interface AccountInsights {
  readonly accountId: AccountId;
  readonly currency: Currency;
  readonly monthly: readonly MonthlyFlow[];
  /** Largest first. */
  readonly byCategory: readonly CategorySpend[];
}

/** Share of the total in basis points (1/100 of a percent), in exact integer maths. */
export function shareBasisPoints(part: bigint, total: bigint): number {
  return total === 0n ? 0 : Number((part * 10_000n) / total);
}

/** Sum of the totals, in minor units (kept out of components; see isNegative). */
export function totalMinor(items: readonly CategorySpend[]): bigint {
  return items.reduce((sum, item) => sum + item.total.minor, 0n);
}
