import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/types';
import { Price } from './Price';
import { Rating } from './Rating';

type HeadingLevel = 'h2' | 'h3';

export function ProductCard({
  product,
  eager = false,
  heading: Heading = 'h3',
}: {
  product: Product;
  eager?: boolean;
  /** h2 directly under the page's h1, h3 inside a titled section. */
  heading?: HeadingLevel;
}) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface">
      <Image
        src={product.image}
        alt=""
        width={800}
        height={800}
        sizes="(min-width: 80rem) 18rem, (min-width: 48rem) 30vw, 50vw"
        loading={eager ? 'eager' : 'lazy'}
        className="aspect-square w-full bg-surface-muted object-cover transition-transform group-hover:scale-[1.02]"
      />
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Heading className="line-clamp-2 text-sm font-medium">
          {/* The link covers the whole card; one link per card for screen readers. */}
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </Heading>
        <Rating rating={product.rating} reviewCount={product.reviewCount} />
        <div className="mt-auto">
          <Price price={product.price} mrp={product.mrp} />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  products,
  eagerCount = 0,
  heading = 'h3',
}: {
  products: Product[];
  eagerCount?: number;
  heading?: HeadingLevel;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
      {products.map((product, i) => (
        <li key={product.id}>
          <ProductCard product={product} eager={i < eagerCount} heading={heading} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul
      className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-card border border-line bg-surface">
          <div className="aspect-square animate-pulse bg-surface-muted" />
          <div className="space-y-2 p-3">
            <div className="h-4 w-4/5 rounded bg-surface-muted" />
            <div className="h-4 w-2/5 rounded bg-surface-muted" />
            <div className="h-6 w-1/3 rounded bg-surface-muted" />
          </div>
        </li>
      ))}
    </ul>
  );
}
