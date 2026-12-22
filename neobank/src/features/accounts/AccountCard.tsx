import { ACCOUNT_KIND_LABELS, availableToSpend, type Account } from '@/domain/account';
import { formatMoney } from '@/domain/money';
import { assertNever } from '@/shared/assert';
import { Text } from '@/shared/ui/Text';
import { useSelectedAccount } from '@/features/accounts/selectedAccount';

/** Kind-specific details: TypeScript narrows `account` in each case. */
function AccountDetail({ account }: { account: Account }) {
  switch (account.kind) {
    case 'savings':
      return <>{`Interest ${account.interestRatePercent}% p.a.`}</>;
    case 'current':
      return <>{`Overdraft limit ${formatMoney(account.overdraftLimit)}`}</>;
    case 'creditCard':
      return (
        <>{`Limit ${formatMoney(account.creditLimit)} · due ${new Date(account.paymentDueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}</>
      );
    default:
      return assertNever(account);
  }
}

export function AccountCard({ account }: { account: Account }) {
  const { selectedId, select } = useSelectedAccount();
  const selected = selectedId === account.id;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => {
        select(account.id);
      }}
      className={`w-full rounded-lg border p-4 text-left transition-colors ${
        selected
          ? 'border-brand-600 bg-brand-50'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <Text as="p" size="sm" tone="muted">
        {`${ACCOUNT_KIND_LABELS[account.kind]} · ${account.maskedNumber}`}
      </Text>
      <Text as="h2" size="lg">
        {account.name}
      </Text>
      <Text
        as="p"
        size="xl"
        tone={account.balance.minor < 0n ? 'danger' : 'default'}
        className="tabular-nums"
      >
        {formatMoney(account.balance)}
      </Text>
      <Text as="p" size="sm" tone="muted">
        <AccountDetail account={account} />
      </Text>
      <Text as="p" size="sm" tone="muted">
        {`Available ${formatMoney(availableToSpend(account))}`}
      </Text>
    </button>
  );
}
