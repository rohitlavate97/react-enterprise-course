import { useQuery } from '@tanstack/react-query';
import { useDeferredValue, useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import type { AccountId } from '@/domain/account';
import type { Category } from '@/domain/transaction';
import { accountsQuery } from '@/features/accounts/queries';
import {
  buildIndex,
  LEDGER_SORTS,
  LEDGER_YEAR,
  ledgerQueryOptions,
  queryLedger,
  summarise,
  type LedgerQuery,
  type LedgerSort,
} from '@/features/explorer/ledgerQuery';
import { VirtualLedgerTable } from '@/features/explorer/VirtualLedgerTable';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Card } from '@/shared/ui/Card';
import { PageHeading } from '@/shared/ui/PageHeading';
import { Skeleton } from '@/shared/ui/Skeleton';

const CATEGORIES: readonly Category[] = [
  'salary',
  'rent',
  'groceries',
  'utilities',
  'transfer',
  'cardPayment',
  'other',
];

/**
 * 10,000 transactions searched in memory. Three performance decisions:
 * 1. VIRTUALISE the table: only visible rows exist in the DOM.
 * 2. Build the search index once per dataset (useMemo on the data).
 * 3. DEFER the filter: typing updates the input at once (urgent), and the
 *    results follow as a non-blocking, interruptible render (useDeferredValue).
 */
export function ExplorerPage() {
  const { t } = useTranslation();
  const format = useFormatters();
  const ids = { search: useId(), category: useId(), sort: useId() };
  const accountId = useParams()['accountId'] as AccountId;
  const account = useQuery(accountsQuery()).data?.find((a) => a.id === accountId);
  const ledger = useQuery(ledgerQueryOptions(accountId));

  const [query, setQuery] = useState<LedgerQuery>({ q: '', category: 'all', sort: 'newest' });
  const deferred = useDeferredValue(query);
  const isStale = deferred !== query;

  const index = useMemo(() => (ledger.data ? buildIndex(ledger.data) : null), [ledger.data]);
  const rows = useMemo(() => (index ? queryLedger(index, deferred) : []), [index, deferred]);
  const summary = useMemo(
    () => (account ? summarise(rows, account.currency) : null),
    [rows, account],
  );

  const select = 'min-h-9 rounded-lg border border-line-strong bg-surface px-2 text-sm text-fg';

  return (
    <div className="flex flex-col gap-4">
      <PageHeading title={t('explorer.title')} />
      <p className="text-fg-muted">
        {t('explorer.intro', { year: LEDGER_YEAR, account: account?.name ?? '' })}
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={ids.search} className="text-xs font-medium text-fg-muted">
            {t('explorer.search')}
          </label>
          <input
            id={ids.search}
            type="search"
            value={query.q}
            onChange={(event) => {
              setQuery({ ...query, q: event.target.value });
            }}
            className="min-h-9 w-72 rounded-lg border border-line-strong bg-surface px-3 text-sm text-fg"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={ids.category} className="text-xs font-medium text-fg-muted">
            {t('explorer.category')}
          </label>
          <select
            id={ids.category}
            value={query.category}
            onChange={(event) => {
              const category = CATEGORIES.find((c) => c === event.target.value) ?? 'all';
              setQuery({ ...query, category });
            }}
            className={select}
          >
            <option value="all">{t('explorer.allCategories')}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`category.${c}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={ids.sort} className="text-xs font-medium text-fg-muted">
            {t('explorer.sort')}
          </label>
          <select
            id={ids.sort}
            value={query.sort}
            onChange={(event) => {
              const sort: LedgerSort =
                LEDGER_SORTS.find((s) => s === event.target.value) ?? 'newest';
              setQuery({ ...query, sort });
            }}
            className={select}
          >
            {LEDGER_SORTS.map((s) => (
              <option key={s} value={s}>
                {t(`explorer.sortValue.${s}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {ledger.isPending && (
        <div role="status" className="flex flex-col gap-3">
          <span className="sr-only">{t('explorer.loading', { year: LEDGER_YEAR })}</span>
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-[60vh] w-full" />
        </div>
      )}
      {ledger.isError && (
        <p role="alert" className="text-negative">
          {ledger.error.message}
        </p>
      )}
      {ledger.isSuccess && summary && (
        <>
          <Card className="flex flex-wrap items-center gap-x-8 gap-y-2 p-4 text-sm">
            <p role="status" className="font-medium">
              {isStale ? t('explorer.updating') : t('explorer.count', { count: summary.count })}
            </p>
            <p>
              <span className="text-fg-muted">{t('explorer.moneyIn')} </span>
              <span className="amount font-medium text-positive">
                {format.money(summary.moneyIn)}
              </span>
            </p>
            <p>
              <span className="text-fg-muted">{t('explorer.moneyOut')} </span>
              <span className="amount font-medium">{format.money(summary.moneyOut)}</span>
            </p>
          </Card>
          {rows.length === 0 ? (
            <p className="text-fg-muted">{t('explorer.empty')}</p>
          ) : (
            <VirtualLedgerTable rows={rows} label={t('explorer.tableLabel')} busy={isStale} />
          )}
        </>
      )}
    </div>
  );
}
