import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { z } from 'zod';
import type { AccountId } from '@/domain/account';
import { AccountCard } from '@/features/accounts/AccountCard';
import { accountsQuery } from '@/features/accounts/queries';
import { SelectedAccountContext } from '@/features/accounts/selectedAccount';
import { TransactionsTable } from '@/features/accounts/TransactionsTable';
import { fromQuery, matchAsync } from '@/shared/async/asyncState';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';
import { Text } from '@/shared/ui/Text';

// The stored id is validated, then branded: storage is outside the type system.
const storedId = z
  .string()
  .regex(/^acc-\d+$/)
  .transform((id) => id as AccountId)
  .nullable();

export function AccountsPage() {
  const state = fromQuery(useQuery(accountsQuery()));
  const [selectedId, setSelectedId] = useLocalStorage('neobank:selected-account', storedId, null);
  const selection = useMemo(
    () => ({ selectedId, select: setSelectedId }),
    [selectedId, setSelectedId],
  );

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <title>Accounts · NeoBank</title>
      <Text as="h1" size="xl">
        Your accounts
      </Text>
      {matchAsync(state, {
        loading: () => (
          <Text as="p" role="status" tone="muted">
            Loading accounts…
          </Text>
        ),
        error: (error) => (
          <Text as="p" role="alert" tone="danger">
            {error.message}
          </Text>
        ),
        success: (accounts) => {
          const selected = accounts.find((account) => account.id === selectedId) ?? accounts[0];
          return (
            <SelectedAccountContext value={{ ...selection, selectedId: selected?.id ?? null }}>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {accounts.map((account) => (
                  <li key={account.id}>
                    <AccountCard account={account} />
                  </li>
                ))}
              </ul>
              {selected && <TransactionsTable account={selected} />}
            </SelectedAccountContext>
          );
        },
      })}
    </main>
  );
}
