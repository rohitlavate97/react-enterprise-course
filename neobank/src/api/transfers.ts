import { apiClient } from '@/api/client';
import { parseBody, send } from '@/api/errors';
import { toTransfer } from '@/api/mappers';
import { transferDto } from '@/api/schemas';
import { toDecimalString } from '@/domain/money';
import type { Transfer, TransferRequest } from '@/domain/transfer';

/**
 * POST /transfers. The caller owns the Idempotency-Key: it is created once per
 * transfer the user intends to make, and reused for every retry of it, so a
 * timeout followed by "Try again" can never pay twice.
 */
export async function createTransfer(
  request: TransferRequest,
  idempotencyKey: string,
): Promise<Transfer> {
  const data = await send(
    apiClient.POST('/transfers', {
      params: { header: { 'Idempotency-Key': idempotencyKey } },
      body: {
        fromAccountId: request.fromAccountId,
        beneficiaryId: request.beneficiaryId,
        amount: { amount: toDecimalString(request.amount), currency: request.amount.currency },
        ...(request.reference && { reference: request.reference }),
      },
    }),
  );
  return toTransfer(parseBody(transferDto, data));
}
