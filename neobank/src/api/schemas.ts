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

export const categoryDto = z.enum([
  'SALARY',
  'RENT',
  'GROCERIES',
  'UTILITIES',
  'TRANSFER',
  'CARD_PAYMENT',
  'OTHER',
]) satisfies z.ZodType<Schemas['Category']>;

export const transactionDto = z.object({
  id: z.string(),
  accountId: z.string(),
  bookedAt: z.iso.datetime(),
  description: z.string(),
  direction: z.enum(['DEBIT', 'CREDIT']),
  amount: moneyDto,
  status: z.enum(['PENDING', 'POSTED', 'FAILED']),
  category: categoryDto,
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

export const insightsDto = z.object({
  accountId: z.string(),
  currency: currencyDto,
  monthly: z.array(
    z.object({ month: z.string().regex(/^\d{4}-\d{2}$/), moneyIn: moneyDto, moneyOut: moneyDto }),
  ),
  byCategory: z.array(z.object({ category: categoryDto, total: moneyDto })),
}) satisfies z.ZodType<Schemas['AccountInsights']>;

export const beneficiaryDto = z.object({
  id: z.string(),
  name: z.string(),
  bankName: z.string(),
  maskedAccount: z.string(),
  currency: currencyDto,
}) satisfies z.ZodType<Schemas['Beneficiary']>;

export const transferDto = z.object({
  id: z.string(),
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED']),
  fromAccountId: z.string(),
  beneficiaryId: z.string(),
  amount: moneyDto,
  reference: z.string().exactOptional(),
  createdAt: z.iso.datetime(),
}) satisfies z.ZodType<Schemas['Transfer']>;

export type AccountDto = z.infer<typeof accountDto>;
export type TransactionDto = z.infer<typeof transactionDto>;
export type InsightsDto = z.infer<typeof insightsDto>;
export type BeneficiaryDto = z.infer<typeof beneficiaryDto>;
export type TransferDto = z.infer<typeof transferDto>;
