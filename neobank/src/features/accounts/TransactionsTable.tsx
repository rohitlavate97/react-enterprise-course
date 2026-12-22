import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { Account } from '@/domain/account';
import { formatMoney } from '@/domain/money';
import { signedAmount, type Transaction, type TransactionStatus } from '@/domain/transaction';
import { transactionsQuery } from '@/features/accounts/queries';
import { fromQuery, matchAsync } from '@/shared/async/asyncState';
import type { Column, SortState } from '@/shared/ui/columns';
import { DataTable } from '@/shared/ui/DataTable';
import { Text } from '@/shared/ui/Text';

const STATUS_LABELS = {
  pending: 'Pending',
  posted: 'Posted',
  failed: 'Failed',
} as const satisfies Record<TransactionStatus, string>;

const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Kolkata',
});

const COLUMNS: readonly Column<Transaction>[] = [
  {
    key: 'bookedAt',
    header: 'Date',
    sortable: true,
    cell: (value) => dateTime.format(new Date(value)),
  },
  { key: 'description', header: 'Description', sortable: true },
  {
    key: 'status',
    header: 'Status',
    cell: (_status, tx) =>
      // Narrowing on the union: failureReason exists only when status is 'failed'.
      tx.status === 'failed'
        ? `${STATUS_LABELS.failed}: ${tx.failureReason}`
        : STATUS_LABELS[tx.status],
  },
  {
    key: 'display:amount',
    header: 'Amount',
    align: 'end',
    cell: (tx) => (
      <span className={tx.direction === 'credit' ? 'text-emerald-700' : ''}>
        {formatMoney(signedAmount(tx), 'en-IN', { signDisplay: 'exceptZero' })}
      </span>
    ),
  },
];

export function TransactionsTable({ account }: { account: Account }) {
  const [sort, setSort] = useState<SortState<Transaction>>({ key: 'bookedAt', direction: 'desc' });
  const state = fromQuery(useQuery(transactionsQuery(account.id, { page: 0, size: 20 })));

  return (
    <section aria-labelledby="transactions-heading" className="space-y-3">
      <Text as="h2" id="transactions-heading" size="lg">
        {`Recent transactions · ${account.name}`}
      </Text>
      {matchAsync(state, {
        loading: () => (
          <Text as="p" role="status" tone="muted">
            Loading transactions…
          </Text>
        ),
        error: (error) => (
          <Text as="p" role="alert" tone="danger">
            {error.message}
          </Text>
        ),
        success: (page, isRefreshing) => (
          <div aria-busy={isRefreshing} className={isRefreshing ? 'opacity-60' : ''}>
            <DataTable
              caption={`Transactions for ${account.name}`}
              rows={page.items}
              columns={COLUMNS}
              getRowId={(tx) => tx.id}
              sort={sort}
              onSortChange={setSort}
              empty="No transactions yet."
            />
            <Text as="p" size="sm" tone="muted" className="mt-2">
              {`Showing ${String(page.items.length)} of ${String(page.totalItems)}`}
            </Text>
          </div>
        ),
      })}
    </section>
  );
}
