import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { z } from 'zod';
import type { TransactionQuery } from '@/api/accounts';
import type { TransactionStatus } from '@/domain/transaction';

export const PAGE_SIZES = [10, 20, 50] as const;
export const SORTS = ['bookedAt,desc', 'bookedAt,asc', 'amount,desc', 'amount,asc'] as const;
export type SortParam = (typeof SORTS)[number];

/**
 * The table's server-owned state lives in the URL, so a filtered page can be
 * bookmarked, shared with a colleague, and restored by Back. The URL is user
 * input: every value is validated, and anything invalid falls back to its
 * default (`.catch`) instead of breaking the page.
 */
export const transactionsSearchSchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).catch(1), // 1-based for humans
  size: z.coerce
    .number()
    .refine((n): n is (typeof PAGE_SIZES)[number] => PAGE_SIZES.some((size) => size === n))
    .catch(20),
  sort: z.enum(SORTS).catch('bookedAt,desc'),
  status: z.enum(['pending', 'posted', 'failed']).optional().catch(undefined),
  q: z.string().trim().max(100).catch(''),
});

export type TransactionsSearch = z.infer<typeof transactionsSearchSchema>;
export const DEFAULT_SEARCH: TransactionsSearch = transactionsSearchSchema.parse({});

export function parseTransactionsSearch(params: URLSearchParams): TransactionsSearch {
  return transactionsSearchSchema.parse(Object.fromEntries(params));
}

/** Only non-default values go into the URL: /accounts/acc-1001?sort=amount,desc */
export function toSearchParams(search: TransactionsSearch): URLSearchParams {
  const params = new URLSearchParams();
  if (search.page !== DEFAULT_SEARCH.page) params.set('page', String(search.page));
  if (search.size !== DEFAULT_SEARCH.size) params.set('size', String(search.size));
  if (search.sort !== DEFAULT_SEARCH.sort) params.set('sort', search.sort);
  if (search.status) params.set('status', search.status);
  if (search.q) params.set('q', search.q);
  return params;
}

const STATUS_TO_API = {
  pending: 'PENDING',
  posted: 'POSTED',
  failed: 'FAILED',
} as const satisfies Record<TransactionStatus, string>;

/** URL state → the contract's query (0-based page, UPPER_CASE status). */
export function toTransactionQuery(search: TransactionsSearch): TransactionQuery {
  return {
    page: search.page - 1,
    size: search.size,
    sort: search.sort,
    ...(search.status && { status: STATUS_TO_API[search.status] }),
    ...(search.q && { q: search.q }),
  };
}

export function useTransactionsSearch() {
  const [params, setParams] = useSearchParams();
  const search = useMemo(() => parseTransactionsSearch(params), [params]);
  const update = useCallback(
    (patch: Partial<TransactionsSearch>, options?: { replace?: boolean }) => {
      // Changing a filter or the sort invalidates the page number.
      const resetsPage = !('page' in patch);
      setParams(
        (current) =>
          toSearchParams({
            ...parseTransactionsSearch(current),
            ...(resetsPage && { page: 1 }),
            ...patch,
          }),
        { replace: options?.replace ?? false },
      );
    },
    [setParams],
  );
  return [search, update] as const;
}
