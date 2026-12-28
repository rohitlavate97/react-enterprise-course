'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { CART_COOKIE } from '@/features/cart/server';
import { requireSession } from '@/features/auth/server';
import { api, ApiError } from '@/shared/api/client';
import { checkoutResponseDto } from '@/shared/api/contract';
import { logger } from '@/shared/observability/logger';
import { addressSchema, type AddressField } from '../address';

export interface CheckoutState {
  status: 'idle' | 'error';
  message?: string;
  fieldErrors?: Partial<Record<AddressField, string>>;
  values?: Partial<Record<AddressField, string>>;
}

/**
 * Places the order and sends the customer to the payment page.
 *
 * The idempotency key comes from a hidden field rendered with the page, so
 * a double click, a retry after a timeout, or the browser re-posting the
 * form all reuse the SAME key, and the backend returns the same order
 * instead of creating two. A fresh page load gets a fresh key.
 */
export async function placeOrder(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const session = await requireSession('/checkout');
  const raw = Object.fromEntries(
    (['fullName', 'line1', 'city', 'pincode', 'phone'] as const).map((f) => [
      f,
      String(formData.get(f) ?? ''),
    ]),
  ) as Record<AddressField, string>;
  const key = z.uuid().safeParse(formData.get('idempotencyKey'));
  if (!key.success)
    return { status: 'error', message: 'Please reload the page and try again.', values: raw };

  const address = addressSchema.safeParse(raw);
  if (!address.success) {
    const fieldErrors: CheckoutState['fieldErrors'] = {};
    for (const issue of address.error.issues) {
      const field = issue.path[0] as AddressField;
      fieldErrors[field] ??= issue.message;
    }
    return { status: 'error', message: 'Check the highlighted fields.', fieldErrors, values: raw };
  }

  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return { status: 'error', message: 'Your cart is empty.' };

  let redirectUrl: string;
  try {
    const result = await api('/checkout', checkoutResponseDto, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${session.accessToken}`,
        'x-cart-id': cartId,
        'idempotency-key': key.data,
      },
      body: { shippingAddress: address.data },
    });
    logger.info('checkout.order_created', {
      orderId: result.order.id,
      total: result.order.total.amount,
    });
    redirectUrl = result.payment.redirectUrl;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect('/login?next=/checkout');
      if (error.problem.code === 'CART_EMPTY')
        return { status: 'error', message: 'Your cart is empty.' };
      if (error.status < 500) return { status: 'error', message: error.problem.title, values: raw };
    }
    logger.error('checkout.failed', {
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      status: 'error',
      message: 'We could not place your order. Nothing was charged. Please try again.',
      values: raw,
    };
  }
  redirect(redirectUrl); // outside try: redirect() works by throwing
}
