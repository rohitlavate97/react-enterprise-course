import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { toTransaction } from '@/api/mappers';
import type { AccountId } from '@/domain/account';
import { db } from '@/mocks/data';
import { csvField, toCsv } from '@/features/transactions/export/csv';
import { fetchAllTransactions } from '@/features/transactions/export/fetchAll';
import { toXlsx } from '@/features/transactions/export/xlsx';

const rows = db.transactions
  .filter((tx) => tx.accountId === 'acc-1001')
  .slice(0, 3)
  .map(toTransaction);

describe('CSV', () => {
  it('quotes per RFC 4180 and neutralises formulas in text, not in numbers', () => {
    expect(csvField('Rent, December')).toBe('"Rent, December"');
    expect(csvField('He said "hi"')).toBe('"He said ""hi"""');
    expect(csvField('=HYPERLINK("https://evil.example","Refund")')).toBe(
      `"'=HYPERLINK(""https://evil.example"",""Refund"")"`,
    );
    expect(csvField('+91 98200 00000')).toBe("'+91 98200 00000");
    expect(csvField('-2346.50', 'number')).toBe('-2346.50');
  });

  it('starts with a BOM, uses CRLF, and writes bank dates and signed amounts', () => {
    const csv = toCsv(rows);
    expect(csv.startsWith('\uFEFFDate,Description,Category,Status,Amount,Currency\r\n')).toBe(true);
    expect(csv.split('\r\n')[1]).toBe(
      '2026-12-21,Salary – Acme Logistics,salary,pending,95000.00,INR',
    );
    expect(csv.split('\r\n')[2]).toBe(
      '2026-12-18,Rent – Green Park Apartments,rent,posted,-28000.00,INR',
    );
  });
});

describe('Excel', () => {
  it('writes a real workbook with typed cells', async () => {
    const blob = await toXlsx(rows);
    const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
    const sheet = strFromU8(files['xl/worksheets/sheet1.xml'] ?? new Uint8Array());
    expect(sheet).toContain('<v>-28000</v>'); // a number, not text
    const strings = strFromU8(files['xl/sharedStrings.xml'] ?? new Uint8Array());
    expect(strings).toContain('Salary – Acme Logistics');
  });
});

describe('fetchAllTransactions', () => {
  it('follows the pages, and stops at the cap', async () => {
    const all = await fetchAllTransactions('acc-1001' as AccountId, { sort: 'bookedAt,desc' });
    expect(all).toMatchObject({ truncated: false });
    expect(all.items).toHaveLength(60);
    const capped = await fetchAllTransactions('acc-1001' as AccountId, {}, 25);
    expect(capped.items).toHaveLength(25);
    expect(capped.truncated).toBe(true);
  });
});
