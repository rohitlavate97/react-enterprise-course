import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ProductGrid, ProductGridSkeleton } from '@/features/catalogue';
import { DEFAULT_FILTERS } from '@/features/catalogue';
import { getCategories, searchProducts } from '@/features/catalogue/server';

/** Six category landing pages, generated at build time (SSG): ● in the build output. */
export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ category: category.id }));
}

async function findCategory(id: string) {
  return (await getCategories()).find((category) => category.id === id);
}

export async function generateMetadata({ params }: PageProps<'/c/[category]'>): Promise<Metadata> {
  const category = await findCategory((await params).category);
  if (!category) return {};
  return {
    title: category.name,
    description: `${category.description}. Shop ${category.name.toLowerCase()} at My-Ekart with free delivery over ₹499.`,
    alternates: { canonical: `/c/${category.id}` },
  };
}

export default function CategoryPage({ params }: PageProps<'/c/[category]'>) {
  return (
    <Suspense fallback={<ProductGridSkeleton count={8} />}>
      <CategoryListing params={params} />
    </Suspense>
  );
}

async function CategoryListing({ params }: Pick<PageProps<'/c/[category]'>, 'params'>) {
  const { category: id } = await params;
  const category = await findCategory(id);
  if (!category) notFound();
  const products = await searchProducts({ ...DEFAULT_FILTERS, category: id });
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
        <ol className="flex gap-2">
          <li>
            <Link href="/" className="hover:text-fg">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{category.name}</li>
        </ol>
      </nav>
      <header>
        <h1 className="text-3xl font-bold">{category.name}</h1>
        <p className="mt-1 text-fg-muted">{category.description}</p>
      </header>
      <ProductGrid products={products.items} eagerCount={4} heading="h2" />
      <p>
        <Link href={`/products?category=${id}`} className="font-medium text-brand underline">
          Filter and sort {category.name.toLowerCase()}
        </Link>
      </p>
    </div>
  );
}
