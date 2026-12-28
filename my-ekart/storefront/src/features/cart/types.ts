import type { Product } from '@/features/catalogue';
import type { Paise } from '@/shared/lib/money';

export interface CartLine {
  id: string;
  product: Product;
  quantity: number;
  lineTotal: Paise;
}

export interface Cart {
  items: CartLine[];
  subtotal: Paise;
  shipping: Paise;
  total: Paise;
  itemCount: number;
}
