import { QueryClient } from '@tanstack/react-query';
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';
import type { Page } from '@/api/accounts';
import type { Account, AccountId } from '@/domain/account';
import { parseMoney } from '@/domain/money';
import type { Transaction, TransactionId } from '@/domain/transaction';
import type { TransferId } from '@/domain/transfer';
import { accountKeys } from '@/features/accounts/queries';
import { db } from '@/mocks/data';
import { setTransferSettleMs } from '@/mocks/handlers';
import { publish } from '@/mocks/live';
import { server } from '@/mocks/node';
import { applyLiveEvent } from '@/realtime/applyLiveEvent';
import { backoffDelay } from '@/realtime/backoff';
import { openEventStream, type ConnectionStatus } from '@/realtime/eventStream';
import { parseLiveEvent } from '@/realtime/liveEvents';
import { renderApp } from '@/test/renderApp';

const ACC = 'acc-1001' as AccountId;

/** The polite toast region (the notification centre holds the same text, closed). */
function toasts() {
  const region = document.querySelector<HTMLElement>('[aria-live="polite"]');
  if (!region) throw new Error('no toast region');
  return within(region);
}

describe('live events: parsing and backoff', () => {
  it('validates events and ignores unknown or malformed ones', () => {
    expect(
      parseLiveEvent({
        type: 'balance.updated',
        accountId: 'acc-1001',
        balance: { amount: '10.50', currency: 'INR' },
      }),
    ).toMatchObject({ kind: 'balanceUpdated', balance: { minor: 1050n } });
    expect(parseLiveEvent({ type: 'balance.updated', accountId: 'acc-1001' })).toBeNull();
    expect(parseLiveEvent({ type: 'account.deleted' })).toBeNull();
  });

  it('backs off exponentially with full jitter, up to a ceiling', () => {
    const top = () => 1; // the largest possible random value
    expect([0, 1, 2, 3, 4, 5, 6].map((a) => backoffDelay(a, { random: top }))).toEqual([
      1000, 2000, 4000, 8000, 16_000, 30_000, 30_000,
    ]);
    expect(backoffDelay(3, { random: () => 0.25 })).toBe(2000);
  });
});

describe('applyLiveEvent', () => {
  const tx = (id: string, status: Transaction['status']): Transaction =>
    ({
      id: id as TransactionId,
      accountId: ACC,
      bookedAt: '2026-12-23T10:00:00Z',
      description: 'Transfer',
      direction: 'debit',
      amount: parseMoney('100', 'INR'),
      category: 'transfer',
      status,
    }) as Transaction;

  it('patches a balance in place', () => {
    const client = new QueryClient();
    client.setQueryData<Account[]>(accountKeys.list(), [
      {
        id: ACC,
        kind: 'savings',
        name: 'S',
        maskedNumber: '1',
        currency: 'INR',
        balance: parseMoney('1', 'INR'),
        interestRatePercent: '1',
      },
    ]);
    applyLiveEvent(client, {
      kind: 'balanceUpdated',
      accountId: ACC,
      balance: parseMoney('99.99', 'INR'),
    });
    expect(client.getQueryData<Account[]>(accountKeys.list())?.[0]?.balance.minor).toBe(9999n);
  });

  it('patches a settled transfer in every cached page, then marks the lists stale', () => {
    const client = new QueryClient();
    const keyA = accountKeys.transactions(ACC, { page: 0 });
    const keyB = accountKeys.transactions(ACC, { page: 0, status: 'PENDING' });
    const page: Page<Transaction> = {
      items: [tx('tx-1', 'pending')],
      page: 0,
      totalPages: 1,
      totalItems: 1,
    };
    client.setQueryData(keyA, page);
    client.setQueryData(keyB, page);
    applyLiveEvent(client, {
      kind: 'transferUpdated',
      transferId: 't' as TransferId,
      transactionId: 'tx-1' as TransactionId,
      accountId: ACC,
      status: 'completed',
    });
    for (const key of [keyA, keyB]) {
      expect(client.getQueryData<Page<Transaction>>(key)?.items[0]?.status).toBe('posted');
      expect(client.getQueryState(key)?.isInvalidated).toBe(true);
    }
  });

  it('invalidates instead of guessing where a new transaction belongs', () => {
    const client = new QueryClient();
    const key = accountKeys.transactions(ACC, { page: 2, sort: 'amount,asc' });
    client.setQueryData(key, { items: [], page: 2, totalPages: 3, totalItems: 60 });
    applyLiveEvent(client, { kind: 'transactionCreated', transaction: tx('tx-new', 'posted') });
    expect(client.getQueryState(key)?.isInvalidated).toBe(true);
    expect(client.getQueryData<Page<Transaction>>(key)?.items).toHaveLength(0); // not patched
  });
});

describe('openEventStream', () => {
  it('reconnects with backoff after the server refuses, then goes live', async () => {
    server.use(
      http.get('/api/v1/stream/events', () => new HttpResponse(null, { status: 503 }), {
        once: true,
      }),
    );
    const statuses: ConnectionStatus[] = [];
    const close = openEventStream({
      url: '/api/v1/stream/events',
      events: [],
      onMessage: () => undefined,
      onStatus: (s) => statuses.push(s),
      delay: () => 0,
    });
    await waitFor(() => {
      expect(statuses.at(-1)).toBe('live');
    });
    expect(statuses).toEqual(['connecting', 'reconnecting', 'live']);
    close();
  });
});

describe('live updates in the app', () => {
  afterEach(() => {
    setTransferSettleMs(4000);
  });

  it('shows Live, patches balances, and notifies about money received', async () => {
    const { user } = renderApp('/accounts/acc-1001');
    expect(await screen.findByRole('status', { name: 'Live updates: Live' })).toBeInTheDocument();
    await screen.findByText('Showing 1–20 of 60');

    publish({
      type: 'balance.updated',
      accountId: 'acc-1001',
      balance: { amount: '200000.00', currency: 'INR' },
    });
    expect(await screen.findByText('₹2,00,000.00')).toBeInTheDocument();

    const transaction = {
      ...(db.transactions[0] ?? ({} as never)),
      id: 'tx-live',
      description: 'UPI from Ravi',
      direction: 'CREDIT' as const,
      amount: { amount: '750.00', currency: 'INR' as const },
      status: 'POSTED' as const,
    };
    db.transactions.unshift(transaction);
    publish({ type: 'transaction.created', transaction });
    expect(await toasts().findByText('₹750.00 received')).toBeInTheDocument();
    expect(await screen.findByText('UPI from Ravi', { selector: 'span' })).toBeInTheDocument(); // the refetched table
    expect(screen.getByRole('button', { name: 'Notifications, 1 unread' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Notifications, 1 unread' }));
    await user.click(screen.getByRole('button', { name: 'Mark all as read' }));
    expect(screen.getByRole('button', { name: 'Notifications, 0 unread' })).toBeInTheDocument();
  });

  it('turns a pending transfer into posted when the bank settles it', async () => {
    setTransferSettleMs(50);
    const { user } = renderApp('/accounts/acc-1001');
    await screen.findByRole('status', { name: 'Live updates: Live' });
    await user.click(
      within(screen.getByRole('main')).getByRole('button', { name: 'New transfer' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'New transfer' });
    await user.selectOptions(
      await within(dialog).findByRole('combobox', { name: 'To payee' }),
      'ben-2201',
    );
    await user.type(within(dialog).getByRole('textbox', { name: 'Amount (INR)' }), '500');
    await user.click(within(dialog).getByRole('button', { name: 'Review transfer' }));
    await user.click(await within(dialog).findByRole('button', { name: 'Send ₹500.00' }));
    await within(dialog).findByRole('heading', { name: 'Transfer submitted' });

    expect(await toasts().findByText('Transfer completed')).toBeInTheDocument();
    const row = (await screen.findByText('Transfer to Sneha Patil')).closest('tr');
    await waitFor(() => {
      expect(row).toHaveTextContent('Posted');
    });
  });
});
