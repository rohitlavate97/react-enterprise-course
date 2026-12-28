import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import type { Order } from '@/features/account';
import { getMyOrders } from '@/features/account/server';
import { logout } from '@/features/auth/server';
import { ApiError } from '@/shared/api/client';
import { formatPrice } from '@/shared/lib/money';

export const metadata: Metadata = { title: 'Your account', robots: { index: false } };

const STATUS: Record<Order['status'], string> = {
  PENDING_PAYMENT: 'Awaiting payment',
  PAID: 'Paid',
  PAYMENT_FAILED: 'Payment failed',
  PLACED: 'Placed',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

/**
 * A strict-CSP route (see shared/security/csp.ts): rendered per request,
 * so every script can carry this response's nonce. No static shell.
 */
export const instant = false;

export default async function AccountPage() {
  await connection();
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-card bg-surface" />}>
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  let account: Awaited<ReturnType<typeof getMyOrders>>;
  try {
    // The real check happens inside: the proxy only redirected early.
    account = await getMyOrders('/account');
  } catch (error) {
    // The backend token expired before our cookie did: sign in again.
    if (error instanceof ApiError && error.status === 401) redirect('/login?next=/account');
    throw error;
  }
  const { fullName, email, orders } = account;
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Hello, {fullName}</h1>
          <p className="text-sm text-fg-muted">{email}</p>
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
