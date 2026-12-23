import type { AccountId } from '@/domain/account';
import type { BeneficiaryId } from '@/domain/beneficiary';
import type { Money } from '@/domain/money';
import type { Brand } from '@/shared/types/brand';

export type TransferId = Brand<string, 'TransferId'>;
export type TransferStatus = 'pending' | 'completed' | 'failed';

export interface TransferRequest {
  readonly fromAccountId: AccountId;
  readonly beneficiaryId: BeneficiaryId;
  readonly amount: Money;
  readonly reference?: string;
}

export interface Transfer extends TransferRequest {
  readonly id: TransferId;
  readonly status: TransferStatus;
  readonly createdAt: string;
}
