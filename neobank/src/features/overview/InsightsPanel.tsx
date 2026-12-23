import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense, useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Account } from '@/domain/account';
import type { AccountInsights } from '@/domain/insights';
import { insightsQuery } from '@/features/accounts/queries';
import { CategoryBreakdown } from '@/features/overview/CategoryBreakdown';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Card } from '@/shared/ui/Card';
import { Skeleton } from '@/shared/ui/Skeleton';

const CashflowChart = lazy(() => import('@/features/overview/CashflowChart'));
const MONTHS = 6;

export function InsightsPanel({ account }: { account: Account }) {
  const { t } = useTranslation();
  const query = useQuery(insightsQuery(account.id, MONTHS));
  const categoriesId = useId();

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card className="flex flex-col gap-3 p-5 lg:col-span-3">
        <div>
          <h2 className="text-lg font-semibold">{t('insights.title')}</h2>
          <p className="text-sm text-fg-muted">
            {t('insights.subtitle', { account: account.name, count: MONTHS })}
          </p>
        </div>
        {query.isPending && <Skeleton className="h-64 w-full" />}
        {query.isError && (
          <p role="alert" className="text-negative">
            {query.error.message}
          </p>
        )}
        {query.isSuccess && (
          <>
            {/* The chart is a picture for sighted users; the table below is the
                same data for everyone else (and for anyone who wants exact numbers). */}
            <figure aria-label={t('insights.chartLabel', { account: account.name })}>
              <Suspense fallback={<Skeleton className="h-64 w-full" />}>
                <CashflowChart insights={query.data} />
              </Suspense>
            </figure>
            <FlowTable insights={query.data} />
          </>
        )}
      </Card>
      <Card className="flex flex-col gap-3 p-5 lg:col-span-2">
        <h2 id={categoriesId} className="text-lg font-semibold">
          {t('insights.byCategory')}
        </h2>
        {query.isPending && <Skeleton className="h-48 w-full" />}
        {query.isSuccess && (
          <CategoryBreakdown items={query.data.byCategory} labelledBy={categoriesId} />
        )}
      </Card>
    </div>
  );
}

function FlowTable({ insights }: { insights: AccountInsights }) {
  const { t } = useTranslation();
  const format = useFormatters();
  return (
    <details className="text-sm">
      <summary className="cursor-pointer font-medium text-accent">
        {t('insights.showTable')}
      </summary>
      <table className="mt-3 w-full text-left">
        <caption className="sr-only">{t('insights.title')}</caption>
        <thead className="text-xs text-fg-muted">
          <tr>
            <th scope="col" className="py-1 font-medium">
              {t('insights.month')}
            </th>
            <th scope="col" className="py-1 text-right font-medium">
              {t('insights.moneyIn')}
            </th>
            <th scope="col" className="py-1 text-right font-medium">
              {t('insights.moneyOut')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {insights.monthly.map((m) => (
            <tr key={m.month}>
              <th scope="row" className="py-1.5 font-normal">
                {format.month(m.month, 'long')}
              </th>
              <td className="amount py-1.5 text-right">{format.money(m.moneyIn)}</td>
              <td className="amount py-1.5 text-right">{format.money(m.moneyOut)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
