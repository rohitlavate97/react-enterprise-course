import 'server-only';
import { requireSession } from '@/features/auth/server';
import { api } from '@/shared/api/client';
import { orderDto, pageDto } from '@/shared/api/contract';
import { parseAmount } from '@/shared/lib/money';
import type { Order } from '../types';

/**
 * The signed-in customer's orders. The DAL resolves the user and the backend
 * token, so no caller can ask for someone else's orders.
 */
export async function getMyOrders(
  nextPath = '/account',
): Promise<{ fullName: string; email: string; orders: Order[] }> {
  const session = await requireSession(nextPath);
  const page = await api('/orders', pageDto(orderDto), {
    headers: { authorization: `Bearer ${session.accessToken}` },
  });
  return {
    fullName: session.fullName,
    email: session.email,
    orders: page.content.map((o) => ({ ...o, total: parseAmount(o.total.amount) })),
  };
}
