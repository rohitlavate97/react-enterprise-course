import { db } from '@/mocks/data';
import { publish } from '@/mocks/live';
import { fromMinor, toMinor } from '@/mocks/money';

const PAYERS = ['Ravi Kulkarni', 'Sneha Patil', 'Acme Logistics', 'Maya Joshi'];

/**
 * Development only (started from mocks/browser.ts, never in tests): every
 * 30 seconds an incoming UPI payment lands in Everyday Savings, so the live
 * updates, toasts and notification centre have something to show.
 */
export function startDemoTicker(everyMs = 30_000): () => void {
  let count = 0;
  const timer = setInterval(() => {
    const account = db.accounts.find((a) => a.id === 'acc-1001');
    if (!account) return;
    count += 1;
    const amount = fromMinor(BigInt(25_000 + ((count * 7919) % 90_000)) * 10n);
    const transaction = {
      id: `tx-live-${String(count)}`,
      accountId: account.id,
      bookedAt: new Date().toISOString(),
      description: `UPI from ${PAYERS[count % PAYERS.length] ?? 'a friend'}`,
      direction: 'CREDIT' as const,
      amount: { amount, currency: account.currency },
      status: 'POSTED' as const,
      category: 'TRANSFER' as const,
    };
    db.transactions.unshift(transaction);
    account.balance = {
      amount: fromMinor(toMinor(account.balance.amount) + toMinor(amount)),
      currency: account.currency,
    };
    publish({ type: 'transaction.created', transaction });
    publish({ type: 'balance.updated', accountId: account.id, balance: account.balance });
  }, everyMs);
  return () => {
    clearInterval(timer);
  };
}
