import type { Paise } from '@/shared/lib/money';

export interface Order {
  id: string;
  number: string;
  status:
    | 'PENDING_PAYMENT'
    | 'PAID'
    | 'PAYMENT_FAILED'
    | 'PLACED'
    | 'PACKED'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED';
  placedAt: string;
  total: Paise;
  itemCount: number;
}
