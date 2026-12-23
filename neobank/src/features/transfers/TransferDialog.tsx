import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/errors';
import { createTransfer } from '@/api/transfers';
import { availableToSpend, type Account, type AccountId } from '@/domain/account';
import type { Beneficiary } from '@/domain/beneficiary';
import type { Transfer, TransferRequest } from '@/domain/transfer';
import { accountKeys, accountsQuery, beneficiariesQuery } from '@/features/accounts/queries';
import {
  makeTransferSchema,
  toTransferRequest,
  type TransferErrorKey,
  type TransferFormValues,
} from '@/features/transfers/transferForm';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { SelectField, TextField } from '@/shared/ui/Field';
import { Skeleton } from '@/shared/ui/Skeleton';

type Step =
  | { name: 'edit' }
  /** The key is created when the user reviews a NEW request, and reused for every retry of it. */
  | { name: 'review'; request: TransferRequest; idempotencyKey: string }
  | { name: 'done'; transfer: Transfer };

interface TransferDialogProps {
  open: boolean;
  onClose: () => void;
  presetAccountId: AccountId | undefined;
}

export function TransferDialog({ open, onClose, presetAccountId }: TransferDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('transfer.title')}
      description={t('transfer.description')}
      closeLabel={t('common.close')}
    >
      {/* Mounted only while open: every opening starts a fresh form. */}
      <TransferFlow onClose={onClose} presetAccountId={presetAccountId} />
    </Dialog>
  );
}

function TransferFlow({
  onClose,
  presetAccountId,
}: {
  onClose: () => void;
  presetAccountId: AccountId | undefined;
}) {
  const { t } = useTranslation();
  const accounts = useQuery(accountsQuery());
  const payees = useQuery(beneficiariesQuery());
  const [step, setStep] = useState<Step>({ name: 'edit' });

  if (accounts.isPending || payees.isPending) {
    return (
      <div role="status" className="flex flex-col gap-3">
        <span className="sr-only">{t('common.loading')}</span>
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
    );
  }
  if (accounts.isError || payees.isError) {
    return (
      <p role="alert" className="text-negative">
        {(accounts.error ?? payees.error)?.message}
      </p>
    );
  }

  return (
    <TransferSteps
      step={step}
      setStep={setStep}
      accounts={accounts.data}
      payees={payees.data}
      presetAccountId={presetAccountId}
      onClose={onClose}
    />
  );
}

function TransferSteps({
  step,
  setStep,
  accounts,
  payees,
  presetAccountId,
  onClose,
}: {
  step: Step;
  setStep: (step: Step) => void;
  accounts: readonly Account[];
  payees: readonly Beneficiary[];
  presetAccountId: AccountId | undefined;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const format = useFormatters();
  const form = useForm<
    TransferFormValues,
    unknown,
    ReturnType<ReturnType<typeof makeTransferSchema>['parse']>
  >({
    resolver: zodResolver(makeTransferSchema(accounts, payees)),
    defaultValues: {
      fromAccountId: presetAccountId ?? accounts[0]?.id ?? '',
      beneficiaryId: '',
      amount: '',
      reference: '',
    },
    mode: 'onSubmit', // no errors while the user is still typing…
    reValidateMode: 'onChange', // …but once shown, they clear as soon as they are fixed
  });
  const [fromAccountId, beneficiaryId] = useWatch({
    control: form.control,
    name: ['fromAccountId', 'beneficiaryId'],
  });
  const account = accounts.find((a) => a.id === fromAccountId);
  const payee = payees.find((p) => p.id === beneficiaryId);

  // Move focus to each new step's heading, so a screen reader announces it.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstFieldRef = useRef<HTMLSelectElement | null>(null);
  useEffect(() => {
    if (step.name === 'edit') firstFieldRef.current?.focus();
    else headingRef.current?.focus();
  }, [step.name]);

  if (step.name === 'review') {
    return (
      <ReviewStep
        step={step}
        accounts={accounts}
        payees={payees}
        headingRef={headingRef}
        onEdit={() => {
          setStep({ name: 'edit' });
        }}
        onDone={(transfer) => {
          setStep({ name: 'done', transfer });
        }}
      />
    );
  }

  if (step.name === 'done') {
    const donePayee = payees.find((p) => p.id === step.transfer.beneficiaryId);
    return (
      <div className="flex flex-col gap-4">
        <h3 ref={headingRef} tabIndex={-1} className="text-base font-semibold focus:outline-none">
          {t('transfer.doneTitle')}
        </h3>
        <p role="status" className="rounded-lg bg-positive-soft p-3 text-sm text-positive">
          {t('transfer.doneBody', {
            amount: format.money(step.transfer.amount),
            payee: donePayee?.name ?? '',
          })}
        </p>
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              form.reset();
              setStep({ name: 'edit' });
            }}
          >
            {t('transfer.newTransfer')}
          </Button>
          <Button onClick={onClose}>{t('common.close')}</Button>
        </div>
      </div>
    );
  }

  const errors = form.formState.errors;
  /** Errors carry i18n keys; some need values from the current selection. */
  const message = (key: string | undefined) =>
    key === undefined
      ? undefined
      : t(key as TransferErrorKey, {
          account: account?.name ?? '',
          available: account ? format.money(availableToSpend(account)) : '',
          payee: payee?.name ?? '',
          currency: payee?.currency ?? '',
        });

  const { ref: fromRef, ...fromField } = form.register('fromAccountId');

  return (
    <form
      noValidate // our messages, not the browser's, and the same in every browser
      className="flex flex-col gap-4"
      // handleSubmit returns a promise; `void` marks it as deliberately not awaited.
      onSubmit={(event) =>
        void form.handleSubmit((values) => {
          const chosen = accounts.find((a) => a.id === values.fromAccountId);
          if (!chosen) return;
          setStep({
            name: 'review',
            request: toTransferRequest(values, chosen),
            idempotencyKey: crypto.randomUUID(),
          });
        })(event)
      }
    >
      <SelectField
        label={t('transfer.from')}
        hint={
          account && t('transfer.available', { amount: format.money(availableToSpend(account)) })
        }
        {...fromField}
        ref={(element) => {
          fromRef(element);
          firstFieldRef.current = element;
        }}
      >
        {accounts.map((a) => (
          <option key={a.id} value={a.id}>
            {`${a.name} (${a.maskedNumber}) · ${format.money(a.balance)}`}
          </option>
        ))}
      </SelectField>
      <SelectField
        label={t('transfer.to')}
        error={message(errors.beneficiaryId?.message)}
        {...form.register('beneficiaryId')}
      >
        <option value="">{t('transfer.choosePayee')}</option>
        {payees.map((p) => (
          <option key={p.id} value={p.id}>
            {`${p.name} · ${p.bankName} ${p.maskedAccount} (${p.currency})`}
          </option>
        ))}
      </SelectField>
      <TextField
        label={`${t('transfer.amount')} (${account?.currency ?? ''})`}
        hint={t('transfer.amountHint')}
        error={message(errors.amount?.message)}
        // Not type="number": that accepts "1e5", changes on scroll, rejects
        // "1,500" and parses by the browser's locale. A decimal keypad is enough.
        inputMode="decimal"
        autoComplete="off"
        {...form.register('amount')}
      />
      <TextField
        label={t('transfer.reference')}
        hint={t('transfer.referenceHint')}
        error={message(errors.reference?.message)}
        maxLength={60} // the schema enforces 35 with a message; this stops runaway pastes
        {...form.register('reference')}
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button type="submit">{t('transfer.review')}</Button>
      </div>
    </form>
  );
}

function serverMessage(error: unknown, t: ReturnType<typeof useTranslation>['t']): string {
  if (error instanceof ApiError) {
    if (error.kind === 'network') return t('transfer.server.network');
    switch (error.code) {
      case 'INSUFFICIENT_FUNDS':
      case 'CURRENCY_MISMATCH':
      case 'IDEMPOTENCY_CONFLICT':
        return t(`transfer.server.${error.code}`);
      case undefined: // no code: not a business rule (e.g. a 500)
      default:
        break; // fall through to the generic message
    }
  }
  // Server text is English and for developers; show it only as a last resort.
  return t('transfer.server.other', { message: error instanceof Error ? error.message : '' });
}

function ReviewStep({
  step,
  accounts,
  payees,
  headingRef,
  onEdit,
  onDone,
}: {
  step: Extract<Step, { name: 'review' }>;
  accounts: readonly Account[];
  payees: readonly Beneficiary[];
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onEdit: () => void;
  onDone: (transfer: Transfer) => void;
}) {
  const { t } = useTranslation();
  const format = useFormatters();
  const queryClient = useQueryClient();
  const send = useMutation({
    mutationFn: () => createTransfer(step.request, step.idempotencyKey),
    onSuccess: async (transfer) => {
      // Balances and transaction lists are now stale.
      await queryClient.invalidateQueries({ queryKey: accountKeys.all });
      onDone(transfer);
    },
  });
  const account = accounts.find((a) => a.id === step.request.fromAccountId);
  const payee = payees.find((p) => p.id === step.request.beneficiaryId);
  const conflict = send.error instanceof ApiError && send.error.code === 'IDEMPOTENCY_CONFLICT';

  return (
    <div className="flex flex-col gap-4">
      <h3 ref={headingRef} tabIndex={-1} className="text-base font-semibold focus:outline-none">
        {t('transfer.reviewTitle')}
      </h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-lg bg-surface-muted p-4 text-sm">
        <dt className="text-fg-muted">{t('transfer.from')}</dt>
        <dd>{account && `${account.name} (${account.maskedNumber})`}</dd>
        <dt className="text-fg-muted">{t('transfer.to')}</dt>
        <dd>{payee && `${payee.name} · ${payee.bankName} ${payee.maskedAccount}`}</dd>
        <dt className="text-fg-muted">{t('transfer.amount')}</dt>
        <dd className="amount text-base font-semibold">{format.money(step.request.amount)}</dd>
        {step.request.reference && (
          <>
            <dt className="text-fg-muted">{t('transfer.reference')}</dt>
            <dd>{step.request.reference}</dd>
          </>
        )}
      </dl>
      {send.isError && (
        <p role="alert" className="rounded-lg bg-negative-soft p-3 text-sm text-negative">
          {serverMessage(send.error, t)}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onEdit}>
          {t('transfer.edit')}
        </Button>
        {!conflict && (
          <Button
            isPending={send.isPending}
            onClick={() => {
              send.mutate(); // a retry after an error reuses step.idempotencyKey
            }}
          >
            {t('transfer.send', { amount: format.money(step.request.amount) })}
          </Button>
        )}
      </div>
    </div>
  );
}
