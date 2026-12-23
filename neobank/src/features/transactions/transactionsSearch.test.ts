import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SEARCH,
  parseTransactionsSearch,
  toSearchParams,
  toTransactionQuery,
} from '@/features/transactions/transactionsSearch';

const parse = (query: string) => parseTransactionsSearch(new URLSearchParams(query));

describe('transactions URL state', () => {
  it('uses defaults for an empty query string', () => {
    expect(parse('')).toEqual({ page: 1, size: 20, sort: 'bookedAt,desc', q: '' });
  });

  it('replaces each invalid value with its default instead of failing', () => {
    expect(parse('page=-3&size=7&sort=balance,asc&status=deleted&q=%20rent%20')).toEqual({
      ...DEFAULT_SEARCH,
      q: 'rent',
    });
    expect(parse('page=abc').page).toBe(1);
  });

  it('round-trips, writing only non-default values', () => {
    const search = parse('page=3&size=50&sort=amount,asc&status=failed&q=upi');
    expect(toSearchParams(search).toString()).toBe(
      'page=3&size=50&sort=amount%2Casc&status=failed&q=upi',
    );
    expect(toSearchParams(DEFAULT_SEARCH).toString()).toBe('');
  });

  it('maps to the contract’s query: 0-based page, upper-case status', () => {
    expect(toTransactionQuery(parse('page=2&status=pending&q=rent'))).toEqual({
      page: 1,
      size: 20,
      sort: 'bookedAt,desc',
      status: 'PENDING',
      q: 'rent',
    });
  });
});
