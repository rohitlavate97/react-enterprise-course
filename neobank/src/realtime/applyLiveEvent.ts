import type { QueryClient } from '@tanstack/react-query';
import type { Page } from '@/api/accounts';
import type { Account } from '@/domain/account';
import type { Transaction } from '@/domain/transaction';
import { accountKeys } from '@/features/accounts/queries';
import type { LiveEvent } from '@/realtime/liveEvents';

/**
 * Applies one live event to the TanStack Query cache. Two strategies:
 *
 * - PATCH when the change cannot move a row: a new balance replaces the old
 *   one in place; a settled transfer changes one row's status. Instant, no
 *   request.
 * - INVALIDATE when it can: a new transaction belongs on some pages of some
 *   sorted, filtered views and not others; only the server knows which. Active
 *   queries refetch, inactive ones refetch when next used.
 *
 * After a patch to transactions, the lists are also invalidated, because a
 * "status = pending" view should now lose that row: patch for speed, then
 * let the server reconcile.
 */
export function applyLiveEvent(queryClient: QueryClient, event: LiveEvent): void {
  switch (event.kind) {
    case 'balanceUpdated':
      queryClient.setQueryData<Account[]>(accountKeys.list(), (accounts) =>
        accounts?.map((account) =>
          account.id === event.accountId ? { ...account, balance: event.balance } : account,
        ),
      );
      return;
    case 'transactionCreated': {
      const { accountId } = event.transaction;
      void queryClient.invalidateQueries({ queryKey: [...accountKeys.all, accountId] });
      return;
    }
    case 'transferUpdated': {
      const prefix = [...accountKeys.all, event.accountId, 'transactions'];
      queryClient.setQueriesData<Page<Transaction>>(
        { queryKey: prefix },
        (page) =>
          page && {
            ...page,
            items: page.items.map((tx): Transaction => {
              if (tx.id !== event.transactionId) return tx;
              if (event.status === 'completed') return { ...tx, status: 'posted' };
              if (event.status === 'failed') {
                return { ...tx, status: 'failed', failureReason: event.failureReason ?? '' };
              }
              return tx;
            }),
          },
      );
      void queryClient.invalidateQueries({ queryKey: prefix, refetchType: 'none' });
      return;
    }
  }
}
