import { isNegative } from '@/domain/money';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { netPositionByCurrency } from '@/domain/account';
import { prefetchRoute } from '@/app/routeModules';
import { AccountCard } from '@/features/accounts/AccountCard';
import { accountsQuery, transactionsFetch } from '@/features/accounts/queries';
import { DEFAULT_SEARCH, toTransactionQuery } from '@/features/transactions/transactionsSearch';
import { InsightsPanel } from '@/features/overview/InsightsPanel';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Card } from '@/shared/ui/Card';
import { cn } from '@/shared/ui/cn';
import { PageHeading } from '@/shared/ui/PageHeading';
import { Skeleton } from '@/shared/ui/Skeleton';

export function OverviewPage() {
  const { t } = useTranslation();
  const format = useFormatters();
  const accounts = useQuery(accountsQuery());
  const queryClient = useQueryClient();

  return (
    <div className="flex flex-col gap-8">
      <PageHeading title={t('overview.title')} />

      {accounts.isPending && (
        <div role="status" className="flex flex-col gap-4">
          <span className="sr-only">{t('common.loading')}</span>
          <Skeleton className="h-24 w-full" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-44" />
            ))}
          </div>
        </div>
      )}
      {accounts.isError && (
        <Card role="alert" className="p-5 text-negative">
          {t('common.errorTitle')}: {accounts.error.message}
        </Card>
      )}

      {accounts.isSuccess && (
        <>
          <section aria-labelledby="net-position" className="flex flex-col gap-3">
            <div>
              <h2 id="net-position" className="text-lg font-semibold">
                {t('overview.netPosition')}
              </h2>
              <p className="text-sm text-fg-muted">{t('overview.netPositionHint')}</p>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              {netPositionByCurrency(accounts.data).map((total) => (
                <Card key={total.currency} className="p-5">
                  <dt className="text-sm text-fg-muted">{total.currency}</dt>
                  <dd
                    className={cn(
                      'amount text-3xl font-semibold',
                      isNegative(total) && 'text-negative',
                    )}
                  >
                    {format.money(total)}
                  </dd>
                </Card>
              ))}
            </dl>
          </section>

          <section aria-labelledby="accounts" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 id="accounts" className="text-lg font-semibold">
                {t('overview.accounts')}
              </h2>
              <p className="text-sm text-fg-muted">
                {t('overview.accountCount', { count: accounts.data.length })}
              </p>
            </div>
            {/* Container-free responsive grid: 1 → 2 → 4 columns. */}
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {accounts.data.map((account) => (
                <li key={account.id} className="flex">
                  <AccountCard
                    account={account}
                    // On intent, fetch the page's code AND its first data in parallel.
                    onIntent={() => {
                      prefetchRoute(`/accounts/${account.id}`);
                      queryClient
                        .query(transactionsFetch(account.id, toTransactionQuery(DEFAULT_SEARCH)))
                        .catch(() => undefined);
                    }}
                  />
                </li>
              ))}
            </ul>
          </section>

          {accounts.data[0] && <InsightsPanel account={accounts.data[0]} />}
        </>
      )}
    </div>
  );
}
