import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { listAccounts, listTransactions, type TransactionQuery } from '@/api/accounts';
import { getInsights, listBeneficiaries } from '@/api/insights';
import type { AccountId } from '@/domain/account';

export const accountKeys = {
  all: ['accounts'] as const,
  list: () => [...accountKeys.all, 'list'] as const,
  transactions: (id: AccountId, query: TransactionQuery) =>
    [...accountKeys.all, id, 'transactions', query] as const,
  insights: (id: AccountId, months: number) =>
    [...accountKeys.all, id, 'insights', months] as const,
};

export const accountsQuery = () =>
  queryOptions({ queryKey: accountKeys.list(), queryFn: ({ signal }) => listAccounts(signal) });

/** Every server-owned table state (page, size, sort, filters) is in the key. */
export const transactionsQuery = (id: AccountId, query: TransactionQuery) =>
  queryOptions({
    queryKey: accountKeys.transactions(id, query),
    queryFn: ({ signal }) => listTransactions(id, query, signal),
    placeholderData: keepPreviousData, // keep the old page visible while the next loads
  });

/**
 * The same query as a plain fetch description for queryClient.query(): no
 * placeholderData (an observer option), and a queryFn that is never undefined.
 */
export const transactionsFetch = (id: AccountId, query: TransactionQuery) => ({
  queryKey: accountKeys.transactions(id, query),
  queryFn: ({ signal }: { signal: AbortSignal }) => listTransactions(id, query, signal),
  staleTime: 30_000,
});

export const insightsQuery = (id: AccountId, months = 6) =>
  queryOptions({
    queryKey: accountKeys.insights(id, months),
    queryFn: ({ signal }) => getInsights(id, months, signal),
  });

export const beneficiariesQuery = () =>
  queryOptions({
    queryKey: ['beneficiaries'] as const,
    queryFn: ({ signal }) => listBeneficiaries(signal),
    staleTime: 5 * 60_000,
  });
