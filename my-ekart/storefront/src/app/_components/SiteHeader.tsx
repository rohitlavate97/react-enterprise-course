import Link from 'next/link';
import { Suspense } from 'react';
import { getCategories } from '@/features/catalogue/server';
import { AccountLink, AccountLinkFallback } from '@/features/auth/server';
import { CartLink, CartLinkFallback } from '@/features/cart/server';

/**
 * Static and cached parts (logo, search, categories) are in the prerendered
 * shell; the two per-visitor parts stream in behind their own boundaries,
 * so a slow session lookup never delays the page.
 */
export async function SiteHeader() {
  const categories = await getCategories();
  return (
    <header className="border-b border-line bg-surface">
      <div className="container-page flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight text-brand">
          My-Ekart
        </Link>
        <form
          action="/products"
          role="search"
          className="order-last flex w-full gap-2 md:order-none md:w-auto md:flex-1"
        >
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="Search for kettles, earbuds, books…"
            className="min-h-10 w-full rounded-control border border-line-strong bg-surface px-3 text-sm"
          />
          <button
            type="submit"
            className="min-h-10 rounded-control bg-brand px-4 text-sm font-semibold text-brand-fg hover:bg-brand-strong"
          >
            Search
          </button>
        </form>
        <nav aria-label="Account" className="ml-auto flex items-center gap-4 text-sm">
          <Suspense fallback={<AccountLinkFallback />}>
            <AccountLink />
          </Suspense>
          <Suspense fallback={<CartLinkFallback />}>
            <CartLink />
          </Suspense>
        </nav>
      </div>
      <nav aria-label="Categories" className="border-t border-line">
        <ul className="container-page flex gap-1 overflow-x-auto py-1 text-sm">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/c/${category.id}`}
                className="inline-flex min-h-9 items-center rounded-control px-3 whitespace-nowrap text-fg-muted hover:bg-surface-muted hover:text-fg"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
