import { isNegative } from '@/domain/money';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { availableToSpend, type Account } from '@/domain/account';
import { assertNever } from '@/shared/assert';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Card } from '@/shared/ui/Card';
import { cn } from '@/shared/ui/cn';

/** Kind-specific line: TypeScript narrows `account` in each case. */
export function AccountDetail({ account }: { account: Account }) {
  const { t } = useTranslation();
  const format = useFormatters();
  switch (account.kind) {
    case 'savings':
      return t('account.interest', { rate: format.percent(account.interestRatePercent) });
    case 'current':
      return t('account.overdraft', { amount: format.money(account.overdraftLimit) });
    case 'creditCard':
      return `${t('account.creditLimit', { amount: format.money(account.creditLimit) })} · ${t(
        'account.paymentDue',
        { date: format.date(account.paymentDueDate) },
      )}`;
    default:
      return assertNever(account);
  }
}

/**
 * The whole card is one link (one tab stop, one accessible name: the account
 * name), with the details as plain text inside it. The heading inside a link
 * keeps the page's heading outline intact.
 */
export function AccountCard({ account, onIntent }: { account: Account; onIntent?: () => void }) {
  const { t } = useTranslation();
  const format = useFormatters();
  const negative = isNegative(account.balance);
  return (
    <Card className="relative flex w-full flex-col gap-2 p-5 transition-shadow focus-within:shadow-lg hover:shadow-lg">
      <p className="text-xs font-medium tracking-wide text-fg-muted uppercase">
        {t(`account.kind.${account.kind}`)} · {account.maskedNumber}
      </p>
      <h3 className="text-base font-semibold">
        <Link
          to={`/accounts/${account.id}`}
          onMouseEnter={onIntent}
          onFocus={onIntent}
          // The ::after covers the card, so the whole card is clickable while
          // the link text stays just the name.
          className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
        >
          {account.name}
        </Link>
      </h3>
      <p className={cn('amount text-2xl font-semibold', negative && 'text-negative')}>
        {format.money(account.balance)}
      </p>
      <p className="text-sm text-fg-muted">
        <AccountDetail account={account} />
      </p>
      <p className="text-sm text-fg-muted">
        {t('account.available', { amount: format.money(availableToSpend(account)) })}
      </p>
    </Card>
  );
}
