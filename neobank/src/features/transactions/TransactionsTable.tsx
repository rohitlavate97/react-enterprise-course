import { useQuery } from '@tanstack/react-query';
import {
  columnVisibilityFeature,
  createColumnHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type SortingState,
  type Updater,
} from '@tanstack/react-table';
import { useEffect, useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import type { Account } from '@/domain/account';
import type { Transaction } from '@/domain/transaction';
import { transactionsQuery } from '@/features/accounts/queries';
import { ColumnMenu } from '@/features/transactions/ColumnMenu';
import { ExportMenu } from '@/features/transactions/ExportMenu';
import {
  PAGE_SIZES,
  toTransactionQuery,
  useTransactionsSearch,
  type SortParam,
  type TransactionsSearch,
} from '@/features/transactions/transactionsSearch';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Badge, type BadgeTone } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { cn } from '@/shared/ui/cn';
import { ChevronIcon } from '@/shared/ui/icons';
import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * Registered once, at module scope: only these features (and their code) are
 * in the bundle. No client row models: the SERVER sorts and paginates, so the
 * table only renders state and the rows it is given.
 */
const features = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  columnVisibilityFeature,
});
const column = createColumnHelper<typeof features, Transaction>();

const STATUS_TONES = {
  pending: 'warning',
  posted: 'neutral',
  failed: 'negative',
} as const satisfies Record<Transaction['status'], BadgeTone>;

export type ColumnId = 'bookedAt' | 'description' | 'category' | 'status' | 'amount';
const HIDEABLE: readonly ColumnId[] = ['category', 'status'];
const visibilitySchema = z.record(z.string(), z.boolean());
const EMPTY_ROWS: Transaction[] = [];

function toSorting(sort: SortParam): SortingState {
  const [id = 'bookedAt', direction] = sort.split(',');
  return [{ id, desc: direction === 'desc' }];
}

function toSortParam(sorting: SortingState, fallback: SortParam): SortParam {
  const first = sorting[0];
  if (!first) return fallback;
  const candidate = `${first.id},${first.desc ? 'desc' : 'asc'}`;
  return candidate === 'amount,asc' ||
    candidate === 'amount,desc' ||
    candidate === 'bookedAt,asc' ||
    candidate === 'bookedAt,desc'
    ? candidate
    : fallback;
}

function resolve<T>(updater: Updater<T>, current: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater;
}

export function TransactionsTable({ account }: { account: Account }) {
  const { t } = useTranslation();
  const format = useFormatters();
  const [search, update] = useTransactionsSearch();
  const query = useQuery(transactionsQuery(account.id, toTransactionQuery(search)));
  const [columnVisibility, setColumnVisibility] = useLocalStorage(
    'neobank:transaction-columns',
    visibilitySchema,
    {},
  );

  // Columns depend on the language (headers) and formatters (cells), so they
  // are memoised on those: stable between renders, rebuilt on a locale switch.
  const columns = useMemo(
    () =>
      // columns([...]) keeps each column's own value type (string, Money…) while
      // giving the array the one type the table expects.
      column.columns([
        column.accessor('bookedAt', {
          header: t('tx.col.bookedAt'),
          cell: (info) => <time dateTime={info.getValue()}>{format.date(info.getValue())}</time>,
          sortDescFirst: true,
        }),
        column.accessor('description', {
          header: t('tx.col.description'),
          enableSorting: false,
          enableHiding: false,
          cell: ({ row }) => (
            <div className="flex flex-col">
              <span className="font-medium text-fg">{row.original.description}</span>
              {row.original.status === 'failed' && (
                <span className="text-xs text-negative">
                  {t('tx.failed', { reason: row.original.failureReason })}
                </span>
              )}
            </div>
          ),
        }),
        column.accessor('category', {
          header: t('tx.col.category'),
          enableSorting: false,
          cell: (info) => t(`category.${info.getValue()}`),
        }),
        column.accessor('status', {
          header: t('tx.col.status'),
          enableSorting: false,
          cell: (info) => (
            <Badge tone={STATUS_TONES[info.getValue()]}>
              {t(`tx.statusValue.${info.getValue()}`)}
            </Badge>
          ),
        }),
        column.accessor('amount', {
          header: t('tx.col.amount'),
          sortDescFirst: true,
          cell: ({ row }) => (
            <span
              className={cn(
                'amount font-medium',
                row.original.direction === 'credit' ? 'text-positive' : 'text-fg',
              )}
            >
              {format.signedMoney(row.original.amount, row.original.direction)}
            </span>
          ),
        }),
      ]),
    [t, format],
  );

  const sorting = useMemo(() => toSorting(search.sort), [search.sort]);
  const pagination = useMemo(
    () => ({ pageIndex: search.page - 1, pageSize: search.size }),
    [search.page, search.size],
  );

  const table = useTable({
    features,
    columns,
    data: query.data?.items ?? EMPTY_ROWS,
    // The URL is the single source of truth: the table reads its state from
    // there and writes every change back there.
    state: { sorting, pagination, columnVisibility },
    onSortingChange: (updater) => {
      update({ sort: toSortParam(resolve(updater, sorting), search.sort) });
    },
    onPaginationChange: (updater) => {
      const next = resolve(updater, pagination);
      update({
        page: next.pageSize === search.size ? next.pageIndex + 1 : 1,
        size: next.pageSize as TransactionsSearch['size'],
      });
    },
    onColumnVisibilityChange: (updater) => {
      setColumnVisibility(resolve(updater, columnVisibility));
    },
    manualSorting: true,
    manualPagination: true,
    rowCount: query.data?.totalItems ?? 0,
    enableSortingRemoval: false, // the server always sorts by something
    enableMultiSort: false,
  });

  const total = query.data?.totalItems ?? 0;
  const from = total === 0 ? 0 : (search.page - 1) * search.size + 1;
  const to = Math.min(search.page * search.size, total);
  const filtered = Boolean(search.q || search.status);
  const isUpdating = query.isPlaceholderData && query.isFetching;

  return (
    <Card className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row md:items-end md:justify-between">
        <h2 className="text-lg font-semibold">{t('tx.title')}</h2>
        <Filters search={search} update={update} />
      </div>

      {/* A scrollable region must be reachable by keyboard (axe: scrollable-region-focusable). */}
      <div
        role="region"
        aria-label={t('tx.tableLabel', { account: account.name })}
        tabIndex={0}
        className="overflow-x-auto"
      >
        <table
          aria-busy={isUpdating || query.isPending}
          className={cn(
            'w-full min-w-[40rem] text-left text-sm transition-opacity',
            isUpdating && 'opacity-60',
          )}
        >
          <caption className="sr-only">{t('tx.tableLabel', { account: account.name })}</caption>
          <thead className="bg-surface-muted text-xs text-fg-muted">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  const numeric = header.column.id === 'amount';
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === 'asc'
                          ? 'ascending'
                          : sorted === 'desc'
                            ? 'descending'
                            : undefined
                      }
                      className={cn('px-4 py-3 font-medium', numeric && 'text-right')}
                    >
                      {header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            'inline-flex min-h-6 items-center gap-1 rounded hover:text-fg',
                            numeric && 'flex-row-reverse',
                          )}
                        >
                          <table.FlexRender header={header} />
                          <ChevronIcon
                            className={cn(
                              'size-4 transition-transform',
                              sorted === 'asc' && 'rotate-180',
                              !sorted && 'opacity-30',
                            )}
                          />
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-line">
            {query.isPending &&
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  <td colSpan={table.getVisibleLeafColumns().length} className="px-4 py-3">
                    <Skeleton className="h-5 w-full" />
                  </td>
                </tr>
              ))}
            {query.isError && (
              <tr>
                <td colSpan={table.getVisibleLeafColumns().length} className="px-4 py-8">
                  <p role="alert" className="text-center text-negative">
                    {query.error.message}
                  </p>
                </td>
              </tr>
            )}
            {query.isSuccess && total === 0 && (
              <tr>
                <td
                  colSpan={table.getVisibleLeafColumns().length}
                  className="px-4 py-10 text-center text-fg-muted"
                >
                  <p>{t('tx.empty')}</p>
                  {filtered && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-3"
                      onClick={() => {
                        update({ q: '', status: undefined });
                      }}
                    >
                      {t('tx.clearFilters')}
                    </Button>
                  )}
                </td>
              </tr>
            )}
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-surface-muted/60">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn('px-4 py-3', cell.column.id === 'amount' && 'text-right')}
                  >
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Announced politely when filters or pages change (WCAG 4.1.3). */}
        <p role="status" className="text-sm text-fg-muted">
          {isUpdating ? t('tx.updating') : t('tx.showing', { from, to, total })}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ExportMenu account={account} query={toTransactionQuery(search)} />
          <ColumnMenu
            label={t('tx.columns')}
            columns={table
              .getAllLeafColumns()
              .filter((c) => HIDEABLE.includes(c.id as ColumnId))
              .map((c) => ({
                id: c.id,
                label: t(`tx.col.${c.id as ColumnId}`),
                visible: c.getIsVisible(),
                toggle: () => {
                  c.toggleVisibility();
                },
              }))}
          />
          <PageSizeSelect
            value={search.size}
            onChange={(size) => {
              table.setPageSize(size);
            }}
          />
          <PageButton
            label={t('tx.previous')}
            enabled={table.getCanPreviousPage()}
            onPress={() => {
              table.previousPage();
            }}
            flip
          />
          <span className="text-sm text-fg-muted">
            {t('tx.page', { page: search.page, pages: Math.max(table.getPageCount(), 1) })}
          </span>
          <PageButton
            label={t('tx.next')}
            enabled={table.getCanNextPage()}
            onPress={() => {
              table.nextPage();
            }}
          />
        </div>
      </div>
    </Card>
  );
}

/**
 * aria-disabled instead of disabled: when the last page is reached, focus
 * stays on "Next page" instead of falling to <body>.
 */
function PageButton({
  label,
  enabled,
  onPress,
  flip = false,
}: {
  label: string;
  enabled: boolean;
  onPress: () => void;
  flip?: boolean;
}) {
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={label}
      title={label}
      aria-disabled={!enabled}
      className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      onClick={() => {
        if (enabled) onPress();
      }}
    >
      <ChevronIcon className={cn('size-4', flip ? 'rotate-90' : '-rotate-90')} />
    </Button>
  );
}

function PageSizeSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (size: (typeof PAGE_SIZES)[number]) => void;
}) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <span className="flex items-center gap-2 text-sm text-fg-muted">
      <label htmlFor={id}>{t('tx.pageSize')}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          const size = PAGE_SIZES.find((s) => s === Number(event.target.value));
          if (size) onChange(size);
        }}
        className="min-h-8 rounded-lg border border-line-strong bg-surface px-2 text-fg"
      >
        {PAGE_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </span>
  );
}

function Filters({
  search,
  update,
}: {
  search: TransactionsSearch;
  update: (patch: Partial<TransactionsSearch>, options?: { replace?: boolean }) => void;
}) {
  const { t } = useTranslation();
  const searchId = useId();
  const statusId = useId();
  const [draft, setDraft] = useState(search.q);

  // The text box updates on every key; the URL (and the request) only after a
  // 300 ms pause, with `replace` so typing does not fill the Back history.
  useEffect(() => {
    if (draft.trim() === search.q) return;
    const timer = setTimeout(() => {
      update({ q: draft.trim() }, { replace: true });
    }, 300);
    return () => {
      clearTimeout(timer);
    };
  }, [draft, search.q, update]);

  // Back/Forward or "Clear filters" changes the URL: follow it. Adjusting
  // state while rendering (not in an effect) avoids a second render pass.
  const [lastQ, setLastQ] = useState(search.q);
  if (search.q !== lastQ) {
    setLastQ(search.q);
    setDraft(search.q);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="flex flex-col gap-1">
        <label htmlFor={searchId} className="text-xs font-medium text-fg-muted">
          {t('tx.search')}
        </label>
        <input
          id={searchId}
          type="search"
          value={draft}
          maxLength={100}
          onChange={(event) => {
            setDraft(event.target.value);
          }}
          className="min-h-9 rounded-lg border border-line-strong bg-surface px-3 text-sm text-fg"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={statusId} className="text-xs font-medium text-fg-muted">
          {t('tx.status')}
        </label>
        <select
          id={statusId}
          value={search.status ?? ''}
          onChange={(event) => {
            const value = event.target.value;
            update({
              status:
                value === 'pending' || value === 'posted' || value === 'failed' ? value : undefined,
            });
          }}
          className="min-h-9 rounded-lg border border-line-strong bg-surface px-2 text-sm text-fg"
        >
          <option value="">{t('tx.statusAll')}</option>
          <option value="pending">{t('tx.statusValue.pending')}</option>
          <option value="posted">{t('tx.statusValue.posted')}</option>
          <option value="failed">{t('tx.statusValue.failed')}</option>
        </select>
      </div>
    </div>
  );
}
