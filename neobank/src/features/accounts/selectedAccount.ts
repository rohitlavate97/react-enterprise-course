import type { AccountId } from '@/domain/account';
import { createSafeContext } from '@/shared/context/createSafeContext';

interface SelectedAccount {
  selectedId: AccountId | null;
  select: (id: AccountId) => void;
}

export const [SelectedAccountContext, useSelectedAccount] =
  createSafeContext<SelectedAccount>('SelectedAccount');
