import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { FiltersForm } from '@/features/catalogue';
import { Pagination } from '@/features/catalogue';
import { ProductGrid, ProductGridSkeleton } from '@/features/catalogue';
import { parseFilters } from '@/features/catalogue';
import { getCategories, searchProducts } from '@/features/catalogue/server';

export const metadata: Metadata = {
  title: 'All products',
  description: 'Browse and filter every product at My-Ekart.',
  alternates: { canonical: '/products' },
};

/**
 * The page itself does not await searchParams: it passes the promise down,
 * so the heading and the shell are prerendered and only the results stream.
 */
export default function ProductsPage({ searchParams }: PageProps<'/products'>) {
  return (
    <div className="grid gap-6 md:grid-cols-[16rem_1fr]">
      <aside>
        <Suspense fallback={<div className="h-96 rounded-card border border-line bg-surface" />}>
          <Filters searchParams={searchParams} />
        </Suspense>
      </aside>
      <section aria-labelledby="results-heading">
        <h1 id="results-heading" className="mb-4 text-2xl font-bold">
          Products
        </h1>
        <Suspense fallback={<ProductGridSkeleton count={12} />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}

async function Filters({ searchParams }: Pick<PageProps<'/products'>, 'searchParams'>) {
  const [filters, categories] = await Promise.all([
    searchParams.then(parseFilters),
    getCategories(),
  ]);
  return <FiltersForm filters={filters} categories={categories} />;
}

async function Results({ searchParams }: Pick<PageProps<'/products'>, 'searchParams'>) {
  const filters = parseFilters(await searchParams);
  const result = await searchProducts(filters);
  const count = new Intl.NumberFormat('en-IN').format(result.totalItems);
  return (
    <>
      <p role="status" className="mb-4 text-sm text-fg-muted">
        {result.totalItems === 0
          ? 'No products match these filters.'
          : `${count} ${result.totalItems === 1 ? 'product' : 'products'}${filters.q ? ` for “${filters.q}”` : ''}`}
      </p>
      {result.totalItems === 0 ? (
        <Link href="/products" className="font-medium text-brand underline">
          Clear all filters
        </Link>
      ) : (
        <ProductGrid products={result.items} eagerCount={4} heading="h2" />
      )}
      <Pagination basePath="/products" filters={filters} totalPages={result.totalPages} />
    </>
  );
}
