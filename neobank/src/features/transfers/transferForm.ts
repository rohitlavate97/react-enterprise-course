import { z } from 'zod';
import { availableToSpend, type Account, type AccountId } from '@/domain/account';
import type { Beneficiary, BeneficiaryId } from '@/domain/beneficiary';
import { parseMoney } from '@/domain/money';
import type { TransferRequest } from '@/domain/transfer';

/** What the user types: strings, as inputs give them. */
export interface TransferFormValues {
  fromAccountId: string;
  beneficiaryId: string;
  amount: string;
  reference: string;
}

/**
 * Error messages are i18n KEYS, translated where they are shown, so the
 * schema has no language and switching language re-translates visible errors.
 */
export type TransferErrorKey =
  | 'transfer.errors.payee'
  | 'transfer.errors.amountRequired'
  | 'transfer.errors.amountFormat'
  | 'transfer.errors.amountPositive'
  | 'transfer.errors.insufficient'
  | 'transfer.errors.currency'
  | 'transfer.errors.referenceLong';

const err = (key: TransferErrorKey) => ({ message: key });

/** "1,50,000" and "1 500.5" are fine; grouping characters are not part of the number. */
export function normaliseAmount(raw: string): string {
  return raw.replace(/[,\s\u00a0]/g, '');
}

/**
 * Built per render from the loaded accounts and payees: rules such as
 * "no more than this account can spend" need data, not just the input.
 * The server checks all of it again; this is for fast, friendly feedback.
 */
export function makeTransferSchema(accounts: readonly Account[], payees: readonly Beneficiary[]) {
  return z
    .object({
      fromAccountId: z.string(),
      beneficiaryId: z.string().min(1, err('transfer.errors.payee')),
      amount: z
        .string()
        .transform(normaliseAmount)
        .pipe(
          z
            .string()
            .min(1, err('transfer.errors.amountRequired'))
            .regex(/^\d+(\.\d{1,2})?$/, err('transfer.errors.amountFormat'))
            .refine((value) => /[1-9]/.test(value), err('transfer.errors.amountPositive')),
        ),
      reference: z.string().trim().max(35, err('transfer.errors.referenceLong')),
    })
    .superRefine((values, ctx) => {
      const account = accounts.find((a) => a.id === values.fromAccountId);
      const payee = payees.find((p) => p.id === values.beneficiaryId);
      if (!account || !payee) return;
      if (payee.currency !== account.currency) {
        ctx.addIssue({
          code: 'custom',
          path: ['beneficiaryId'],
          ...err('transfer.errors.currency'),
        });
        return;
      }
      const amount = parseMoney(values.amount, account.currency);
      if (amount.minor > availableToSpend(account).minor) {
        ctx.addIssue({ code: 'custom', path: ['amount'], ...err('transfer.errors.insufficient') });
      }
    });
}

export type ParsedTransfer = z.output<ReturnType<typeof makeTransferSchema>>;

export function toTransferRequest(values: ParsedTransfer, account: Account): TransferRequest {
  return {
    fromAccountId: values.fromAccountId as AccountId,
    beneficiaryId: values.beneficiaryId as BeneficiaryId,
    amount: parseMoney(values.amount, account.currency),
    ...(values.reference && { reference: values.reference }),
  };
}
