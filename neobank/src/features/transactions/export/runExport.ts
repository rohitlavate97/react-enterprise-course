import type { TransactionQuery } from '@/api/accounts';
import type { Account } from '@/domain/account';
import { toCsv } from '@/features/transactions/export/csv';
import { fetchAllTransactions } from '@/features/transactions/export/fetchAll';
import { saveBlob } from '@/shared/files/download';

export type ExportFormat = 'csv' | 'xlsx';

/**
 * The whole export as a plain async function: fetch every row of the view,
 * write the file (the Excel writer is imported only now), save it. Kept out
 * of the component, which React Compiler 1.0 could not compile while it held
 * a dynamic import() and a try/finally (a Phase 16 finding), and which is
 * easier to test this way.
 */
export async function runExport(
  account: Account,
  query: TransactionQuery,
  format: ExportFormat,
): Promise<{ fileName: string; count: number; truncated: boolean }> {
  const { items, truncated } = await fetchAllTransactions(account.id, query);
  const stamp = new Date().toISOString().slice(0, 10);
  const fileName = `${account.name.replace(/[^\p{L}\p{N}]+/gu, '-')}-${stamp}.${format}`;
  const blob =
    format === 'csv'
      ? new Blob([toCsv(items)], { type: 'text/csv;charset=utf-8' })
      : await (await import('@/features/transactions/export/xlsx')).toXlsx(items);
  saveBlob(blob, fileName);
  return { fileName, count: items.length, truncated };
}
