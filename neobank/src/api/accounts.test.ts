import { http, HttpResponse } from 'msw';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { listAccounts, listTransactions, type TransactionQuery } from '@/api/accounts';
import { apiClient } from '@/api/client';
import { ApiError } from '@/api/errors';
import type { AccountId } from '@/domain/account';
import { server } from '@/mocks/node';

const SAVINGS = 'acc-1001' as AccountId;

describe('typed API client', () => {
  it('lists accounts as domain objects', async () => {
    const accounts = await listAccounts();
    expect(accounts.map((account) => account.name)).toContain('Platinum Card');
  });

  it('sends typed query parameters and maps the page', async () => {
    let seen = '';
    server.use(
      http.get('/api/v1/accounts/:accountId/transactions', ({ request }) => {
        seen = new URL(request.url).search;
      }),
    );
    const page = await listTransactions(SAVINGS, {
      page: 1,
      size: 5,
      direction: 'CREDIT',
      q: 'salary',
    });
    expect(seen).toBe('?page=1&size=5&direction=CREDIT&q=salary');
    expect(page.items.every((tx) => tx.direction === 'credit')).toBe(true);
  });

  it('turns Problem Details into ApiError', async () => {
    const error = await listTransactions('acc-9999' as AccountId).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(404);
    expect((error as ApiError).message).toBe('No account acc-9999.');
  });

  it('rejects data that breaks the contract', async () => {
    server.use(http.get('/api/v1/accounts', () => HttpResponse.json([{ id: 1 }])));
    await expect(listAccounts()).rejects.toMatchObject({ kind: 'invalid-response' });
  });

  it('reports network failures', async () => {
    server.use(http.get('/api/v1/accounts', () => HttpResponse.error()));
    await expect(listAccounts()).rejects.toMatchObject({ kind: 'network' });
  });

  it('checks paths and parameters against the contract at compile time', () => {
    expectTypeOf<TransactionQuery['direction']>().toEqualTypeOf<'DEBIT' | 'CREDIT' | undefined>();
    // These lines only need to compile (or fail to): they are never awaited.
    const typo = () =>
      // @ts-expect-error – there is no /account endpoint
      apiClient.GET('/account');
    const badQuery = () =>
      apiClient.GET('/accounts/{accountId}/transactions', {
        // @ts-expect-error – "sideways" is not a Direction
        params: { path: { accountId: 'x' }, query: { direction: 'sideways' } },
      });
    expect([typo, badQuery]).toHaveLength(2);
  });
});
