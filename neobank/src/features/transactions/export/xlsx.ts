import { toDecimalString } from '@/domain/money';
import { signedAmount, type Transaction } from '@/domain/transaction';
import { bankDate, CSV_HEADER } from '@/features/transactions/export/csv';

/**
 * A real .xlsx: typed cells (dates as dates, amounts as numbers with a
 * number format), so the customer can sort and sum at once. Loaded with a
 * dynamic import from the export menu, so the library (and its zip code)
 * costs nothing until someone exports.
 *
 * Excel stores numbers as 64-bit floats: amounts are exact up to 15
 * significant digits, which covers any balance, but identifiers (account
 * numbers, ids) must be written as TEXT.
 */
export async function toXlsx(rows: readonly Transaction[]): Promise<Blob> {
  const { default: writeXlsxFile } = await import('write-excel-file/universal-single-thread');
  const header = CSV_HEADER.map((value) => ({ value, fontWeight: 'bold' as const }));
  const data = rows.map((tx) => [
    { value: new Date(`${bankDate(tx.bookedAt)}T00:00:00Z`), format: 'dd mmm yyyy' },
    { value: tx.description, type: String },
    { value: tx.category, type: String },
    { value: tx.status, type: String },
    { value: Number(toDecimalString(signedAmount(tx))), format: '#,##0.00' },
    { value: tx.amount.currency, type: String },
  ]);
  return writeXlsxFile([header, ...data], {
    sheet: 'Transactions',
    columns: [
      { width: 14 },
      { width: 42 },
      { width: 14 },
      { width: 10 },
      { width: 14 },
      { width: 9 },
    ],
    stickyRowsCount: 1,
  }).toBlob();
}
