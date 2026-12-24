import Link from 'next/link';
import { getCart } from '@/server/cart/cart';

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
      <span>Cart</span>
      <span
        aria-label={`${String(itemCount)} ${itemCount === 1 ? 'item' : 'items'}`}
        className="min-w-6 rounded-full bg-brand px-1.5 text-center text-xs leading-6 font-semibold text-brand-fg"
      >
        {itemCount}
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
