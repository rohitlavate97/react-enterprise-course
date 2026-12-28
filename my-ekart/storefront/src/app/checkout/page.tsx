import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { requireSession } from '@/features/auth/server';
import { getCart } from '@/features/cart/server';
import { CheckoutForm } from '@/features/checkout/server';
import { formatPrice } from '@/shared/lib/money';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

/** Strict-CSP route: rendered per request (see shared/security/csp.ts). */
export const instant = false;

export default async function CheckoutPage() {
  await connection();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-surface" />}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}

async function CheckoutContent() {
  const session = await requireSession('/checkout');
  const cart = await getCart();
  if (cart.items.length === 0) {
    return (
      <div className="rounded-card border border-line bg-surface p-8 text-center">
        <p className="font-medium">Your cart is empty.</p>
        <Link href="/products" className="mt-3 inline-block font-medium text-brand underline">
          Continue shopping
        </Link>
      </div>
    );
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <section
        aria-labelledby="delivery"
        className="rounded-card border border-line bg-surface p-6"
      >
        <h2 id="delivery" className="mb-4 text-lg font-semibold">
          Delivery address
        </h2>
        {/* One key per page view: retries of this form reuse it. */}
        <CheckoutForm idempotencyKey={randomUUID()} defaultName={session.fullName} />
      </section>
      <aside
        aria-labelledby="summary"
        className="h-fit rounded-card border border-line bg-surface p-4"
      >
        <h2 id="summary" className="mb-3 font-semibold">
          Order summary
        </h2>
        <ul className="mb-3 flex flex-col gap-1 text-sm">
          {cart.items.map((line) => (
            <li key={line.id} className="flex justify-between gap-2">
              <span>
                {line.product.name} × {line.quantity}
              </span>
              <span>{formatPrice(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-t border-line pt-2 text-sm">
          <dt>Delivery</dt>
          <dd>{cart.shipping === 0 ? 'Free' : formatPrice(cart.shipping)}</dd>
          <dt className="text-base font-semibold">Total</dt>
          <dd className="text-base font-semibold">{formatPrice(cart.total)}</dd>
        </dl>
      </aside>
    </div>
  );
}
