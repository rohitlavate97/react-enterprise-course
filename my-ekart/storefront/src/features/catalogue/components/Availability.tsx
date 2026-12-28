import { AddToCartForm } from '@/features/cart';
import { addToCart } from '@/features/cart/server';
import { getAvailability } from '@/features/catalogue/server/catalog';

const MAX_PER_ORDER = 10;

/** Live stock and the buy box: request-time data, streamed into the static page. */
export async function Availability({ slug, productId }: { slug: string; productId: string }) {
  const { inStock, deliveryDays } = await getAvailability(slug);
  if (inStock === 0) {
    return (
      <p className="rounded-control bg-surface-muted p-3 font-medium text-negative">
        Currently out of stock.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">
        {inStock <= 5 ? (
          <span className="font-semibold text-warning">Only {inStock} left in stock.</span>
        ) : (
          <span className="font-semibold text-positive">In stock.</span>
        )}{' '}
        Delivery in {deliveryDays} days.
      </p>
      <AddToCartForm
        productId={productId}
        maxQuantity={Math.min(inStock, MAX_PER_ORDER)}
        action={addToCart}
      />
    </div>
  );
}

export function AvailabilitySkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <div className="h-5 w-48 animate-pulse rounded bg-surface-muted" />
      <div className="flex gap-3">
        <div className="h-11 w-24 rounded-control bg-surface-muted" />
        <div className="h-11 flex-1 rounded-control bg-surface-muted" />
      </div>
      <div className="h-5" />
    </div>
  );
}
