import { z } from 'zod';
import { apiClient } from '@/api/client';
import { parseBody, send } from '@/api/errors';
import { toTransaction } from '@/api/mappers';
import { transactionDto } from '@/api/schemas';
import type { AccountId } from '@/domain/account';
import type { Transaction } from '@/domain/transaction';

/** A year of transactions, validated and mapped: about 10,000 rows for Business Current. */
export async function getLedger(
  accountId: AccountId,
  year: number,
  signal?: AbortSignal,
): Promise<Transaction[]> {
  const data = await send(
    apiClient.GET('/accounts/{accountId}/ledger', {
      params: { path: { accountId }, query: { year } },
      ...(signal && { signal }),
    }),
  );
  return parseBody(z.array(transactionDto), data).map(toTransaction);
}
