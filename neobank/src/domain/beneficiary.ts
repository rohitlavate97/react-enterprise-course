import type { Currency } from '@/domain/money';
import type { Brand } from '@/shared/types/brand';

export type BeneficiaryId = Brand<string, 'BeneficiaryId'>;

export interface Beneficiary {
  readonly id: BeneficiaryId;
  readonly name: string;
  readonly bankName: string;
  readonly maskedAccount: string;
  /** A payee receives exactly one currency. */
  readonly currency: Currency;
}
