import type { AccountId } from '@/domain/account';
import { createSafeContext } from '@/shared/context/createSafeContext';

export interface TransferContextValue {
  /** Opens the transfer dialog, optionally with the "from" account chosen. */
  openTransfer: (fromAccountId?: AccountId) => void;
}

export const [TransferContext, useTransfer] = createSafeContext<TransferContextValue>('Transfer');
