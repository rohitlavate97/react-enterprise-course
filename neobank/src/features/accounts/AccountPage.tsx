import { isNegative } from '@/domain/money';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { LEDGER_YEAR } from '@/features/explorer/ledgerQuery';
import { availableToSpend } from '@/domain/account';
import { AccountDetail } from '@/features/accounts/AccountCard';
import { accountsQuery } from '@/features/accounts/queries';
import { StatementDownload } from '@/features/accounts/StatementDownload';
import { TransactionsTable } from '@/features/transactions/TransactionsTable';
import { useTransfer } from '@/features/transfers/TransferContext';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { cn } from '@/shared/ui/cn';
import { SendIcon } from '@/shared/ui/icons';
import { PageHeading } from '@/shared/ui/PageHeading';
import { Skeleton } from '@/shared/ui/Skeleton';

export function AccountPage() {
  const { t } = useTranslation();
  const format = useFormatters();
  const { accountId } = useParams();
  const accounts = useQuery(accountsQuery());
  const { openTransfer } = useTransfer();
  const account = accounts.data?.find((candidate) => candidate.id === accountId);

  if (accounts.isPending) {
    return (
      <div role="status" className="flex flex-col gap-4">
        <span className="sr-only">{t('common.loading')}</span>
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }
  if (accounts.isError) {
    return (
      <Card role="alert" className="p-5 text-negative">
        {accounts.error.message}
      </Card>
    );
  }
  if (!account) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeading title={t('notFound.title')} />
        <p>{t('account.notFound')}</p>
        <Link to="/" className="font-medium text-accent underline">
          {t('notFound.back')}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeading title={account.name}>
        <Button
          onClick={() => {
            openTransfer(account.id);
          }}
        >
          <SendIcon className="size-4" />
          {t('transfer.open')}
        </Button>
      </PageHeading>
      <Card className="grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <p className="text-sm text-fg-muted">
            {t(`account.kind.${account.kind}`)} · {account.maskedNumber}
          </p>
          <p
            className={cn(
              'amount text-3xl font-semibold',
              isNegative(account.balance) && 'text-negative',
            )}
          >
            {format.money(account.balance)}
          </p>
        </div>
        <p className="text-sm text-fg-muted sm:self-end">
          <AccountDetail account={account} />
        </p>
        <p className="text-sm font-medium sm:self-end sm:text-right">
          {t('account.available', { amount: format.money(availableToSpend(account)) })}
        </p>
      </Card>
      <Card className="flex flex-wrap items-end justify-between gap-4 p-5">
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold">{t('statement.title')}</h2>
          <StatementDownload accountId={account.id} />
        </div>
        <Link
          to={`/accounts/${account.id}/explorer`}
          className="text-sm font-medium text-accent underline"
        >
          {t('explorer.open', { year: LEDGER_YEAR })}
        </Link>
      </Card>
      {/* key: a different account starts with fresh table state. */}
      <TransactionsTable key={account.id} account={account} />
    </div>
  );
}
