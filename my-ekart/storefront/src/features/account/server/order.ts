import 'server-only';
import { requireSession } from '@/features/auth/server';
import { api, ApiError } from '@/shared/api/client';
import { orderDto } from '@/shared/api/contract';
import { parseAmount } from '@/shared/lib/money';
import type { Order } from '../types';

/** One of the signed-in customer's orders, or null (missing or someone else's). */
export async function getMyOrder(orderId: string, nextPath: string): Promise<Order | null> {
  const session = await requireSession(nextPath);
  try {
    const order = await api(`/orders/${encodeURIComponent(orderId)}`, orderDto, {
      headers: { authorization: `Bearer ${session.accessToken}` },
    });
    return { ...order, total: parseAmount(order.total.amount) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
