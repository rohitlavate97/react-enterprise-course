import { getLedger } from '@/api/ledger';
import type { AccountId } from '@/domain/account';
import { sumMoney, type Currency, type Money } from '@/domain/money';
import type { Category, Transaction } from '@/domain/transaction';

export const LEDGER_YEAR = 2026;

export const ledgerQueryOptions = (accountId: AccountId) => ({
  queryKey: ['accounts', accountId, 'ledger', LEDGER_YEAR] as const,
  queryFn: ({ signal }: { signal: AbortSignal }) => getLedger(accountId, LEDGER_YEAR, signal),
  staleTime: 5 * 60_000,
});

export const LEDGER_SORTS = ['newest', 'oldest', 'largest', 'smallest'] as const;
export type LedgerSort = (typeof LEDGER_SORTS)[number];

export interface LedgerQuery {
  q: string;
  category: Category | 'all';
  sort: LedgerSort;
}

export interface LedgerIndex {
  rows: readonly Transaction[];
  /** Lower-cased descriptions, computed ONCE per dataset, not per keystroke. */
  haystack: readonly string[];
}

export function buildIndex(rows: readonly Transaction[]): LedgerIndex {
  return { rows, haystack: rows.map((tx) => tx.description.toLocaleLowerCase('en-IN')) };
}

const COMPARE: Record<LedgerSort, (a: Transaction, b: Transaction) => number> = {
  newest: (a, b) => (a.bookedAt < b.bookedAt ? 1 : a.bookedAt > b.bookedAt ? -1 : 0),
  oldest: (a, b) => (a.bookedAt < b.bookedAt ? -1 : a.bookedAt > b.bookedAt ? 1 : 0),
  largest: (a, b) =>
    a.amount.minor < b.amount.minor ? 1 : a.amount.minor > b.amount.minor ? -1 : 0,
  smallest: (a, b) =>
    a.amount.minor < b.amount.minor ? -1 : a.amount.minor > b.amount.minor ? 1 : 0,
};

/** Filter then sort; never mutates the input (toSorted). */
export function queryLedger(index: LedgerIndex, query: LedgerQuery): Transaction[] {
  const needle = query.q.trim().toLocaleLowerCase('en-IN');
  const matches = index.rows.filter(
    (tx, i) =>
      (query.category === 'all' || tx.category === query.category) &&
      (needle === '' || (index.haystack[i] ?? '').includes(needle)),
  );
  // Rows arrive newest first: only re-sort when another order is asked for.
  return query.sort === 'newest' ? matches : matches.toSorted(COMPARE[query.sort]);
}

export interface LedgerSummary {
  count: number;
  moneyIn: Money;
  moneyOut: Money;
}

/** Exact totals of the matching rows (failed payments moved no money). */
export function summarise(rows: readonly Transaction[], currency: Currency): LedgerSummary {
  const moved = rows.filter((tx) => tx.status !== 'failed' && tx.amount.currency === currency);
  return {
    count: rows.length,
    moneyIn: sumMoney(
      moved.filter((tx) => tx.direction === 'credit').map((tx) => tx.amount),
      currency,
    ),
    moneyOut: sumMoney(
      moved.filter((tx) => tx.direction === 'debit').map((tx) => tx.amount),
      currency,
    ),
  };
}
