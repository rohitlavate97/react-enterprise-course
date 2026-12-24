import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Price } from '@/components/Price';
import { Rating } from '@/components/Rating';
import { toAmount } from '@/lib/money';
import { siteUrl } from '@/lib/site';
import { getAllSlugs, getCategories, getProduct } from '@/server/catalog';
import { Availability, AvailabilitySkeleton } from './Availability';
import { Reviews } from './Reviews';

/**
 * Every known product is prerendered at build time. A product added later
 * is served the App Shell on its first visit, rendered in the background,
 * and cached for the next visitor (ISR with Cache Components).
 */
export async function generateStaticParams() {
  return (await getAllSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: 'Product not found' };
  return {
    title: product.name,
    description: `${product.description}. ${product.name} at My-Ekart.`,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: 'website',
      title: product.name,
      description: product.description,
      images: [{ url: product.image, width: 800, height: 800, alt: product.name }],
    },
  };
}

/**
 * The page does not await params: the URL-specific part renders inside a
 * Suspense boundary, so one App Shell (header, layout, skeleton) can be
 * prefetched and reused for every product link, making client navigations
 * instant. Direct visits still get each product's full prerendered HTML,
 * because generateStaticParams made the params known at build time.
 */
export default function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: Pick<PageProps<'/products/[slug]'>, 'params'>) {
  const { slug } = await params;
  const [product, categories] = await Promise.all([getProduct(slug), getCategories()]);
  if (!product) notFound();
  const category = categories.find((c) => c.id === product.category);

  // Structured data for search engines (schema.org Product). Stock is
  // left out: it is request-time data and this script is in the static shell.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: new URL(product.image, siteUrl()).toString(),
    sku: product.id,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: toAmount(product.price),
      url: new URL(`/products/${product.slug}`, siteUrl()).toString(),
    },
  };

  return (
    <article className="flex flex-col gap-10">
      <script
        type="application/ld+json"
        // JSON.stringify does not escape "<": replace it so a product name
        // containing "</script>" cannot break out of the tag (XSS).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link href="/" className="hover:text-fg">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {category && (
            <>
              <li>
                <Link href={`/c/${category.id}`} className="hover:text-fg">
                  {category.name}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          )}
          <li aria-current="page" className="line-clamp-1">
            {product.name}
          </li>
        </ol>
      </nav>
      <div className="grid gap-8 md:grid-cols-2">
        <Image
          src={product.image}
          alt={product.name}
          width={800}
          height={800}
          sizes="(min-width: 80rem) 38rem, (min-width: 48rem) 45vw, 100vw"
          preload
          fetchPriority="high"
          className="aspect-square w-full rounded-card border border-line bg-surface-muted"
        />
        <div className="flex flex-col gap-4">
          <h1 className="text-2xl font-bold md:text-3xl">{product.name}</h1>
          <Rating rating={product.rating} reviewCount={product.reviewCount} />
          <Price price={product.price} mrp={product.mrp} size="lg" />
          <p className="text-sm text-fg-muted">Inclusive of all taxes</p>
          <p>{product.description}.</p>
          <div className="rounded-card border border-line bg-surface p-4">
            <Suspense fallback={<AvailabilitySkeleton />}>
              <Availability slug={product.slug} productId={product.id} />
            </Suspense>
          </div>
        </div>
      </div>
      <Reviews slug={product.slug} />
    </article>
  );
}

/** Shaped like the real page, so nothing jumps when the details arrive. */
function ProductSkeleton() {
  return (
    <div className="flex flex-col gap-10" aria-hidden="true">
      <div className="h-5 w-64 rounded bg-surface-muted" />
      <div className="grid gap-8 md:grid-cols-2">
        <div className="aspect-square w-full animate-pulse rounded-card bg-surface-muted" />
        <div className="flex flex-col gap-4">
          <div className="h-9 w-4/5 rounded bg-surface-muted" />
          <div className="h-5 w-40 rounded bg-surface-muted" />
          <div className="h-9 w-56 rounded bg-surface-muted" />
          <div className="h-28 rounded-card bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}
