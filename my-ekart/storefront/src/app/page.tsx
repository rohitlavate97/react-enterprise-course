import Link from 'next/link';
import { ProductGrid } from '@/features/catalogue';
import { DEFAULT_FILTERS } from '@/features/catalogue';
import { getCategories, searchProducts } from '@/features/catalogue/server';

/**
 * The home page reads only cached catalogue data, so the whole page is
 * prerendered at build time and served as static HTML (○ in the build output).
 */
export default async function HomePage() {
  const [categories, popular] = await Promise.all([
    getCategories(),
    searchProducts({ ...DEFAULT_FILTERS, inStock: true }),
  ]);
  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-card bg-brand-soft px-6 py-10 md:px-10 md:py-14">
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
          Everyday essentials, delivered across India
        </h1>
        <p className="mt-3 max-w-xl text-fg-muted">
          Electronics, home and kitchen, fashion, books and more. Free delivery on orders over ₹499.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex min-h-11 items-center rounded-control bg-brand px-5 font-semibold text-brand-fg hover:bg-brand-strong"
        >
          Browse all products
        </Link>
      </section>

      <section aria-labelledby="categories">
        <h2 id="categories" className="mb-4 text-xl font-semibold">
          Shop by category
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/c/${category.id}`}
                className="flex h-full flex-col rounded-card border border-line bg-surface p-4 hover:border-brand"
              >
                <span className="font-semibold">{category.name}</span>
                <span className="mt-1 text-sm text-fg-muted">{category.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="popular">
        <h2 id="popular" className="mb-4 text-xl font-semibold">
          Popular right now
        </h2>
        <ProductGrid products={popular.items.slice(0, 8)} eagerCount={4} />
      </section>
    </div>
  );
}
