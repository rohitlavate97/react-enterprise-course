import Link from 'next/link';
import { getCart } from '@/features/cart/server/cart';

function CartIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  );
}

/** Reads the visitor's cart cookie: request-time, so it streams in. */
export async function CartLink() {
  const { itemCount } = await getCart();
  return (
    <Link
      href="/cart"
      className="inline-flex min-h-10 items-center gap-1.5 font-medium hover:text-brand"
    >
      <CartIcon />
      <span>Cart</span>{' '}
      {/* The name must contain the visible text (WCAG 2.5.3), so no aria-label:
          the words come from the content. The space between the spans is
          invisible in a flex row but keeps the name "Cart 3 items", not
          "Cart3 items" (both found by tests in Phase 18). */}
      <span className="min-w-6 rounded-full bg-brand px-1.5 text-center text-xs leading-6 font-semibold text-brand-fg">
        {itemCount} <span className="sr-only">{itemCount === 1 ? 'item' : 'items'}</span>
      </span>
    </Link>
  );
}

/** Same size as the real link, so nothing shifts when it streams in. */
export function CartLinkFallback() {
  return (
    <Link href="/cart" className="inline-flex min-h-10 items-center gap-1.5 font-medium">
      <CartIcon />
      <span>Cart</span>
      <span
        aria-hidden="true"
        className="min-w-6 rounded-full bg-surface-muted px-1.5 text-xs leading-6"
      >
        &nbsp;
      </span>
    </Link>
  );
}
