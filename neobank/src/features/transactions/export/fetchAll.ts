import { listTransactions, type TransactionQuery } from '@/api/accounts';
import type { AccountId } from '@/domain/account';
import type { Transaction } from '@/domain/transaction';

export const EXPORT_LIMIT = 1000;

/**
 * Every row of the current view (same sort and filters), page by page, up to
 * a cap. A browser export is for "what I am looking at"; a full history is a
 * server job (a statement, or an export generated in the background).
 */
export async function fetchAllTransactions(
  accountId: AccountId,
  query: TransactionQuery,
  limit = EXPORT_LIMIT,
): Promise<{ items: Transaction[]; truncated: boolean }> {
  const items: Transaction[] = [];
  for (let page = 0; ; page += 1) {
    const result = await listTransactions(accountId, { ...query, page, size: 100 });
    items.push(...result.items);
    if (items.length >= limit) return { items: items.slice(0, limit), truncated: true };
    if (page + 1 >= result.totalPages) return { items, truncated: false };
  }
}
