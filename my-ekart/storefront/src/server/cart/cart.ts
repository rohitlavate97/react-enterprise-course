import 'server-only';
import { cookies } from 'next/headers';
import { parseAmount } from '@/lib/money';
import type { Cart } from '@/lib/types';
import { api } from '@/server/api/client';
import { cartDto, type CartDto } from '@/server/api/contract';
import { toProduct } from '@/server/catalog';

export const CART_COOKIE = 'ekart_cart';
export const EMPTY_CART: Cart = { items: [], subtotal: 0, shipping: 0, total: 0, itemCount: 0 };

export function toCart(dto: CartDto): Cart {
  return {
    items: dto.items.map((item) => ({
      id: item.id,
      product: toProduct(item.product),
      quantity: item.quantity,
      lineTotal: parseAmount(item.lineTotal.amount),
    })),
    subtotal: parseAmount(dto.subtotal.amount),
    shipping: parseAmount(dto.shipping.amount),
    total: parseAmount(dto.total.amount),
    itemCount: dto.itemCount,
  };
}

/** The visitor's cart. Per request and per visitor, so never cached on the server. */
export async function getCart(): Promise<Cart> {
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return EMPTY_CART;
  return toCart(await api('/cart', cartDto, { headers: { 'x-cart-id': cartId } }));
}
