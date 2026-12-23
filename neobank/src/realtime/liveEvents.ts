import { z } from 'zod';
import type { components } from '@/api/schema';
import { toTransaction } from '@/api/mappers';
import { moneyDto, transactionDto } from '@/api/schemas';
import type { AccountId } from '@/domain/account';
import { parseMoney, type Money } from '@/domain/money';
import type { Transaction, TransactionId } from '@/domain/transaction';
import type { TransferId, TransferStatus } from '@/domain/transfer';

/** Run-time validation of every event, tied to the contract like the REST schemas. */
export const liveEventDto = z.discriminatedUnion('type', [
  z.object({ type: z.literal('transaction.created'), transaction: transactionDto }),
  z.object({
    type: z.literal('transfer.updated'),
    transferId: z.string(),
    transactionId: z.string(),
    accountId: z.string(),
    status: z.enum(['PENDING', 'COMPLETED', 'FAILED']),
    failureReason: z.string().exactOptional(),
  }),
  z.object({ type: z.literal('balance.updated'), accountId: z.string(), balance: moneyDto }),
]) satisfies z.ZodType<components['schemas']['LiveEvent']>;

export const LIVE_EVENT_TYPES = [
  'transaction.created',
  'transfer.updated',
  'balance.updated',
] as const;

/** The domain's view of a live event. */
export type LiveEvent =
  | { kind: 'transactionCreated'; transaction: Transaction }
  | {
      kind: 'transferUpdated';
      transferId: TransferId;
      transactionId: TransactionId;
      accountId: AccountId;
      status: TransferStatus;
      failureReason?: string;
    }
  | { kind: 'balanceUpdated'; accountId: AccountId; balance: Money };

/** Unknown or malformed events return null: the stream must never crash the app. */
export function parseLiveEvent(data: unknown): LiveEvent | null {
  const result = liveEventDto.safeParse(data);
  if (!result.success) return null;
  const event = result.data;
  switch (event.type) {
    case 'transaction.created':
      return { kind: 'transactionCreated', transaction: toTransaction(event.transaction) };
    case 'transfer.updated':
      return {
        kind: 'transferUpdated',
        transferId: event.transferId as TransferId,
        transactionId: event.transactionId as TransactionId,
        accountId: event.accountId as AccountId,
        status:
          event.status === 'COMPLETED'
            ? 'completed'
            : event.status === 'FAILED'
              ? 'failed'
              : 'pending',
        ...(event.failureReason !== undefined && { failureReason: event.failureReason }),
      };
    case 'balance.updated':
      return {
        kind: 'balanceUpdated',
        accountId: event.accountId as AccountId,
        balance: parseMoney(event.balance.amount, event.balance.currency),
      };
  }
}
