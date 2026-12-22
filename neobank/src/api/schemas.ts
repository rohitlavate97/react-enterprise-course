import { z } from 'zod';
import type { components } from '@/api/schema';

type Schemas = components['schemas'];

/**
 * Runtime validation of what the server sends. `satisfies z.ZodType<…>` ties
 * each schema to the generated OpenAPI type: if the contract changes and the
 * schema does not, this file stops compiling.
 */
export const currencyDto = z.enum(['INR', 'USD']) satisfies z.ZodType<Schemas['Currency']>;

export const moneyDto = z.object({
  amount: z.string().regex(/^-?\d+(\.\d{1,2})?$/),
  currency: currencyDto,
}) satisfies z.ZodType<Schemas['Money']>;

const accountBase = {
  id: z.string(),
  name: z.string(),
  maskedNumber: z.string(),
  balance: moneyDto,
  currency: currencyDto,
};

export const accountDto = z.discriminatedUnion('type', [
  z.object({ ...accountBase, type: z.literal('SAVINGS'), interestRatePercent: z.string() }),
  z.object({ ...accountBase, type: z.literal('CURRENT'), overdraftLimit: moneyDto }),
  z.object({
    ...accountBase,
    type: z.literal('CREDIT_CARD'),
    creditLimit: moneyDto,
    paymentDueDate: z.iso.date(),
  }),
]) satisfies z.ZodType<Schemas['Account']>;

export const transactionDto = z.object({
  id: z.string(),
  accountId: z.string(),
  bookedAt: z.iso.datetime(),
  description: z.string(),
  direction: z.enum(['DEBIT', 'CREDIT']),
  amount: moneyDto,
  status: z.enum(['PENDING', 'POSTED', 'FAILED']),
  category: z.enum([
    'SALARY',
    'RENT',
    'GROCERIES',
    'UTILITIES',
    'TRANSFER',
    'CARD_PAYMENT',
    'OTHER',
  ]),
  // exactOptional(): the key may be absent, but if present it is a string.
  // `.optional()` also allows an explicit `undefined`, which the generated
  // type (failureReason?: string) forbids under exactOptionalPropertyTypes.
  failureReason: z.string().exactOptional(),
}) satisfies z.ZodType<Schemas['Transaction']>;

export const pagedTransactionsDto = z.object({
  content: z.array(transactionDto),
  page: z.object({
    size: z.number().int(),
    number: z.number().int(),
    totalElements: z.number().int(),
    totalPages: z.number().int(),
  }),
}) satisfies z.ZodType<Schemas['PagedTransactions']>;

export type AccountDto = z.infer<typeof accountDto>;
export type TransactionDto = z.infer<typeof transactionDto>;
