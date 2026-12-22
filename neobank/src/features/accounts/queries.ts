import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { listAccounts, listTransactions, type TransactionQuery } from '@/api/accounts';
import type { AccountId } from '@/domain/account';

export const accountKeys = {
  all: ['accounts'] as const,
  list: () => [...accountKeys.all, 'list'] as const,
  transactions: (id: AccountId, query: TransactionQuery) =>
    [...accountKeys.all, id, 'transactions', query] as const,
};

export const accountsQuery = () =>
  queryOptions({ queryKey: accountKeys.list(), queryFn: ({ signal }) => listAccounts(signal) });

export const transactionsQuery = (id: AccountId, query: TransactionQuery) =>
  queryOptions({
    queryKey: accountKeys.transactions(id, query),
    queryFn: ({ signal }) => listTransactions(id, query, signal),
    placeholderData: keepPreviousData,
  });
