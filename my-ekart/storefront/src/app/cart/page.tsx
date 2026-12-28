import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { formatPrice } from '@/shared/lib/money';
import { getCart, updateCartLine } from '@/features/cart/server';

export const metadata: Metadata = { title: 'Your cart', robots: { index: false } };

/**
 * A strict-CSP route (see shared/security/csp.ts): rendered per request,
 * so every script can carry this response's nonce. No static shell.
 */
export const instant = false;

export default async function CartPage() {
  await connection();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Your cart</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-card bg-surface" />}>
        <CartContents />
      </Suspense>
    </div>
  );
}

async function CartContents() {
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
      <ul className="flex flex-col gap-3" aria-label="Items in your cart">
        {cart.items.map((line) => (
          <li key={line.id} className="flex gap-4 rounded-card border border-line bg-surface p-4">
            <Image
              src={line.product.image}
              alt=""
              width={96}
              height={96}
              className="size-24 rounded-control bg-surface-muted"
            />
            <div className="flex flex-1 flex-col gap-2">
              <Link
                href={`/products/${line.product.slug}`}
                className="font-medium hover:text-brand"
              >
                {line.product.name}
              </Link>
              <p className="text-sm text-fg-muted">{formatPrice(line.product.price)} each</p>
              {/* Plain forms posting to a Server Action: they work without JavaScript. */}
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <form action={updateCartLine} className="flex items-center gap-2">
                  <input type="hidden" name="lineId" value={line.id} />
                  <label htmlFor={`qty-${line.id}`} className="sr-only">
                    Quantity of {line.product.name}
                  </label>
                  <select
                    id={`qty-${line.id}`}
                    name="quantity"
                    defaultValue={line.quantity}
                    className="min-h-10 rounded-control border border-line-strong bg-surface px-2 text-sm"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="min-h-10 rounded-control border border-line-strong px-3 text-sm font-medium hover:bg-surface-muted"
                  >
                    Update
                  </button>
                </form>
                <form action={updateCartLine}>
                  <input type="hidden" name="lineId" value={line.id} />
                  <input type="hidden" name="quantity" value="0" />
                  <button
                    type="submit"
                    className="min-h-10 px-3 text-sm font-medium text-negative hover:underline"
                  >
                    Remove<span className="sr-only"> {line.product.name}</span>
                  </button>
                </form>
              </div>
            </div>
            <p className="font-semibold">{formatPrice(line.lineTotal)}</p>
          </li>
        ))}
      </ul>
      <aside
        aria-labelledby="summary"
        className="h-fit rounded-card border border-line bg-surface p-4"
      >
        <h2 id="summary" className="mb-3 font-semibold">
          Order summary
        </h2>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 text-sm">
          <dt>Items ({cart.itemCount})</dt>
          <dd>{formatPrice(cart.subtotal)}</dd>
          <dt>Delivery</dt>
          <dd>{cart.shipping === 0 ? 'Free' : formatPrice(cart.shipping)}</dd>
          <dt className="border-t border-line pt-2 text-base font-semibold">Total</dt>
          <dd className="border-t border-line pt-2 text-base font-semibold">
            {formatPrice(cart.total)}
          </dd>
        </dl>
        {cart.shipping > 0 && (
          <p className="mt-3 text-sm text-fg-muted">
            Add {formatPrice(49_900 - cart.subtotal)} more for free delivery.
          </p>
        )}
        <Link
          href="/checkout"
          className="mt-4 flex min-h-11 w-full items-center justify-center rounded-control bg-brand font-semibold text-brand-fg"
        >
          Proceed to checkout
        </Link>
      </aside>
    </div>
  );
}
