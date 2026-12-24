'use server';

import { randomUUID } from 'node:crypto';
import { refresh } from 'next/cache';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { api, ApiError } from '@/server/api/client';
import { cartDto } from '@/server/api/contract';
import { CART_COOKIE } from './cart';

export interface AddToCartState {
  status: 'idle' | 'added' | 'error';
  message?: string;
  /** Changes on every result, so the UI can announce repeated adds. */
  at?: number;
}

const THIRTY_DAYS = 60 * 60 * 24 * 30;

/** The anonymous cart id, created on first add. */
async function cartId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(CART_COOKIE)?.value;
  if (existing && z.uuid().safeParse(existing).success) return existing;
  const id = randomUUID();
  store.set(CART_COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: THIRTY_DAYS,
  });
  return id;
}

const addInput = z.object({
  productId: z.uuid(),
  quantity: z.coerce.number().int().min(1).max(10),
});

/*
 * Server Actions are public HTTP endpoints (POST). Every one validates its
 * input as if it came from anyone, because it can.
 */
export async function addToCart(
  _previous: AddToCartState,
  formData: FormData,
): Promise<AddToCartState> {
  const input = addInput.safeParse({
    productId: formData.get('productId'),
    quantity: formData.get('quantity') ?? 1,
  });
  if (!input.success)
    return { status: 'error', message: 'Choose a quantity from 1 to 10.', at: Date.now() };
  try {
    const cart = await api('/cart/items', cartDto, {
      method: 'POST',
      headers: { 'x-cart-id': await cartId() },
      body: input.data,
    });
    // Re-render the dynamic parts of this page (the header's cart count)
    // in the same response. Cached catalogue data is untouched.
    refresh();
    return {
      status: 'added',
      message: `Added to cart. ${String(cart.itemCount)} items in your cart.`,
      at: Date.now(),
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      return {
        status: 'error',
        message: error.problem.detail ?? 'Not enough stock.',
        at: Date.now(),
      };
    }
    throw error;
  }
}

const lineInput = z.object({ lineId: z.uuid(), quantity: z.coerce.number().int().min(0).max(10) });

/** One action for the cart page's quantity forms: 0 removes the line. */
export async function updateCartLine(formData: FormData): Promise<void> {
  const input = lineInput.safeParse({
    lineId: formData.get('lineId'),
    quantity: formData.get('quantity'),
  });
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!input.success || !id) return;
  try {
    await api(`/cart/items/${input.data.lineId}`, cartDto, {
      method: input.data.quantity === 0 ? 'DELETE' : 'PATCH',
      headers: { 'x-cart-id': id },
      ...(input.data.quantity > 0 && { body: { quantity: input.data.quantity } }),
    });
  } catch (error) {
    // Stale page (line already removed) or not enough stock: show the cart as it is.
    if (!(error instanceof ApiError && (error.status === 404 || error.status === 409))) throw error;
  }
  refresh();
}
