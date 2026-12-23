import { toDecimalString } from '@/domain/money';
import { signedAmount, type Transaction } from '@/domain/transaction';
import { BANK_TIME_ZONE } from '@/shared/format/formatters';

/**
 * One CSV field (RFC 4180): quoted when it contains a comma, quote or line
 * break, with quotes doubled. TEXT fields that begin with = + - @ or a
 * tab/carriage return are prefixed with an apostrophe: spreadsheet programs
 * would otherwise run them as formulas ("CSV injection"). A description such
 * as =HYPERLINK("https://evil.example","Refund") comes from outside the bank.
 * Numbers are written by us and left as numbers, so "-2346.50" stays numeric.
 */
export function csvField(value: string | number, kind: 'text' | 'number' = 'text'): string {
  let text = String(value);
  if (kind === 'text' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** "2026-12-22": the bank's calendar date, in ISO form that every spreadsheet reads. */
export function bankDate(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: BANK_TIME_ZONE, dateStyle: 'short' }).format(
    new Date(iso),
  );
}

export const CSV_HEADER = ['Date', 'Description', 'Category', 'Status', 'Amount', 'Currency'];

/**
 * CRLF line ends (RFC 4180) and a UTF-8 byte-order mark, without which Excel
 * opens UTF-8 as a legacy code page and "Salary – Acme" becomes "Salary â€“ Acme".
 */
export function toCsv(rows: readonly Transaction[]): string {
  const lines = [
    CSV_HEADER.join(','),
    ...rows.map((tx) =>
      [
        csvField(bankDate(tx.bookedAt)),
        csvField(tx.description),
        csvField(tx.category),
        csvField(tx.status),
        csvField(toDecimalString(signedAmount(tx)), 'number'),
        csvField(tx.amount.currency),
      ].join(','),
    ),
  ];
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
