import { beforeAll, describe, expect, it } from 'vitest';
import { getLedger } from '@/api/ledger';
import type { AccountId } from '@/domain/account';
import { toDecimalString } from '@/domain/money';
import type { Transaction } from '@/domain/transaction';
import {
  buildIndex,
  queryLedger,
  summarise,
  type LedgerIndex,
} from '@/features/explorer/ledgerQuery';

let rows: Transaction[] = [];
let index: LedgerIndex;
let first: Transaction;
// Inside beforeAll, so the mock API (started by the test setup) is listening.
beforeAll(async () => {
  rows = await getLedger('acc-1002' as AccountId, 2026);
  index = buildIndex(rows);
  const [newest] = rows;
  if (!newest) throw new Error('empty ledger');
  first = newest;
});

describe('ledger queries', () => {
  it('loads the whole year: 10,000 rows, newest first', () => {
    expect(rows).toHaveLength(10_000);
    expect(first.bookedAt > (rows.at(-1)?.bookedAt ?? '')).toBe(true);
  });

  it('filters by text (any case) and category together', () => {
    const needle = first.description.slice(0, 5).toUpperCase();
    const found = queryLedger(index, { q: needle, category: first.category, sort: 'newest' });
    expect(found.length).toBeGreaterThan(0);
    expect(found.length).toBeLessThan(rows.length);
    for (const tx of found) {
      expect(tx.description.toLowerCase()).toContain(needle.toLowerCase());
      expect(tx.category).toBe(first.category);
    }
  });

  it('sorts without mutating the cached rows', () => {
    const largest = queryLedger(index, { q: '', category: 'all', sort: 'largest' });
    const amounts = largest.map((tx) => tx.amount.minor);
    expect(amounts.every((minor, i) => i === 0 || (amounts[i - 1] ?? minor) >= minor)).toBe(true);
    expect(rows[0]).toBe(first);
    // Newest is the order the rows arrive in, so no copy is made.
    expect(queryLedger(index, { q: '', category: 'all', sort: 'newest' })).toEqual(rows);
  });

  it('totals exactly and leaves failed payments out of the money', () => {
    const sample = rows.slice(0, 200);
    const summary = summarise(sample, 'INR');
    const expected = sample
      .filter((tx) => tx.status !== 'failed' && tx.direction === 'debit')
      .reduce((sum, tx) => sum + tx.amount.minor, 0n);
    expect(summary.count).toBe(200);
    expect(summary.moneyOut.minor).toBe(expected);
    expect(toDecimalString(summary.moneyIn)).toMatch(/^\d+\.\d{2}$/);
  });
});
