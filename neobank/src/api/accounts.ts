import { apiClient } from '@/api/client';
import { ApiError, apiErrorFromResponse, parseBody } from '@/api/errors';
import { toAccount, toTransaction } from '@/api/mappers';
import { accountDto, pagedTransactionsDto } from '@/api/schemas';
import type { paths } from '@/api/schema';
import type { Account, AccountId } from '@/domain/account';
import type { Transaction } from '@/domain/transaction';
import { z } from 'zod';

/** Query parameters straight from the contract: no hand-written duplicate. */
export type TransactionQuery = NonNullable<
  paths['/accounts/{accountId}/transactions']['get']['parameters']['query']
>;

export interface Page<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly totalPages: number;
  readonly totalItems: number;
}

async function send<T>(request: Promise<{ data?: T; error?: unknown; response: Response }>) {
  let result: Awaited<typeof request>;
  try {
    result = await request;
  } catch (cause) {
    throw new ApiError('network', 'Could not reach NeoBank. Check your connection.', 0, undefined, {
      cause,
    });
  }
  if (!result.response.ok) throw apiErrorFromResponse(result.response, result.error);
  return result.data;
}

export async function listAccounts(signal?: AbortSignal): Promise<Account[]> {
  const data = await send(apiClient.GET('/accounts', { ...(signal && { signal }) }));
  return parseBody(z.array(accountDto), data).map(toAccount);
}

export async function listTransactions(
  accountId: AccountId,
  query: TransactionQuery = {},
  signal?: AbortSignal,
): Promise<Page<Transaction>> {
  const data = await send(
    apiClient.GET('/accounts/{accountId}/transactions', {
      params: { path: { accountId }, query },
      ...(signal && { signal }),
    }),
  );
  const page = parseBody(pagedTransactionsDto, data);
  return {
    items: page.content.map(toTransaction),
    page: page.page.number,
    totalPages: page.page.totalPages,
    totalItems: page.page.totalElements,
  };
}
