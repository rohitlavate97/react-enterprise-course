import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { getMyOrder } from '@/features/account/server';
import { formatPrice } from '@/shared/lib/money';

export const metadata: Metadata = { title: 'Order status', robots: { index: false } };
export const instant = false;

/**
 * Where the payment provider sends the customer back. The redirect proves
 * nothing (anyone can open this URL): the order's status comes from the
 * backend, which learned it from the signed webhook.
 */
export default async function CheckoutCompletePage({
  searchParams,
}: PageProps<'/checkout/complete'>) {
  await connection();
  const { order } = await searchParams;
  return (
    <Suspense fallback={<div className="h-48 animate-pulse rounded-card bg-surface" />}>
      <OrderStatus orderId={typeof order === 'string' ? order : ''} />
    </Suspense>
  );
}

async function OrderStatus({ orderId }: { orderId: string }) {
  const order = orderId ? await getMyOrder(orderId, `/checkout/complete?order=${orderId}`) : null;
  if (!order) {
    return (
      <div className="rounded-card border border-line bg-surface p-8">
        <h1 className="text-2xl font-bold">Order not found</h1>
        <Link href="/account" className="mt-3 inline-block font-medium text-brand underline">
          See your orders
        </Link>
      </div>
    );
  }
  const view = {
    PAID: { title: 'Thank you! Your order is confirmed.', text: 'We have received your payment.' },
    PAYMENT_FAILED: {
      title: 'Payment failed',
      text: 'Your order was not placed and nothing was charged.',
    },
    PENDING_PAYMENT: {
      title: 'Waiting for payment confirmation',
      text: 'This usually takes a few seconds. Refresh this page, or check your orders later.',
    },
  }[order.status as 'PAID' | 'PAYMENT_FAILED' | 'PENDING_PAYMENT'] ?? {
    title: 'Order status',
    text: '',
  };
  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-8">
      <h1 className="text-2xl font-bold">{view.title}</h1>
      <p>{view.text}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-fg-muted">Order</dt>
        <dd>{order.number}</dd>
        <dt className="text-fg-muted">Total</dt>
        <dd>{formatPrice(order.total)}</dd>
      </dl>
      <div className="flex gap-4">
        {order.status === 'PAYMENT_FAILED' ? (
          <Link href="/cart" className="font-medium text-brand underline">
            Back to your cart
          </Link>
        ) : (
          <Link href="/account" className="font-medium text-brand underline">
            See your orders
          </Link>
        )}
      </div>
    </div>
  );
}
