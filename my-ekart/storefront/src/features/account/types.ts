import type { Paise } from '@/shared/lib/money';

export interface Order {
  id: string;
  number: string;
  status: 'PLACED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  placedAt: string;
  total: Paise;
  itemCount: number;
}
