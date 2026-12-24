import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { formatPrice, parseAmount } from '@/lib/money';
import type { Order } from '@/lib/types';
import { api, ApiError } from '@/server/api/client';
import { orderDto, pageDto } from '@/server/api/contract';
import { logout } from '@/server/auth/actions';
import { requireSession } from '@/server/auth/dal';

export const metadata: Metadata = { title: 'Your account', robots: { index: false } };

const STATUS: Record<Order['status'], string> = {
  PLACED: 'Placed',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-card bg-surface" />}>
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  // The real check. The proxy only redirected early when no cookie was present.
  const session = await requireSession('/account');
  let orders: Order[];
  try {
    const page = await api('/orders', pageDto(orderDto), {
      headers: { authorization: `Bearer ${session.accessToken}` },
    });
    orders = page.content.map((o) => ({ ...o, total: parseAmount(o.total.amount) }));
  } catch (error) {
    // The backend token expired before our cookie did: sign in again.
    if (error instanceof ApiError && error.status === 401) redirect('/login?next=/account');
    throw error;
  }
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Hello, {session.fullName}</h1>
          <p className="text-sm text-fg-muted">{session.email}</p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="min-h-10 rounded-control border border-line-strong px-4 text-sm font-medium hover:bg-surface-muted"
          >
            Sign out
          </button>
        </form>
      </header>
      <section aria-labelledby="orders">
        <h2 id="orders" className="mb-3 text-xl font-semibold">
          Your orders
        </h2>
        <table className="w-full overflow-hidden rounded-card border border-line bg-surface text-left text-sm">
          <thead className="bg-surface-muted text-fg-muted">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">
                Order
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Placed
              </th>
              <th scope="col" className="px-4 py-2 font-medium">
                Status
              </th>
              <th scope="col" className="px-4 py-2 text-right font-medium">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-line">
                <td className="px-4 py-3 font-medium">{order.number}</td>
                <td className="px-4 py-3">
                  <time dateTime={order.placedAt}>{date.format(new Date(order.placedAt))}</time>
                </td>
                <td className="px-4 py-3">{STATUS[order.status]}</td>
                <td className="px-4 py-3 text-right">{formatPrice(order.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
