const count = new Intl.NumberFormat('en-IN');

export function Rating({ rating, reviewCount }: { rating: number; reviewCount: number }) {
  return (
    <p className="flex items-center gap-1.5 text-sm">
      <span className="inline-flex items-center gap-0.5 rounded bg-positive px-1.5 py-0.5 text-xs font-semibold text-white">
        {rating.toFixed(1)}
        <span aria-hidden="true">★</span>
        <span className="sr-only"> out of 5</span>
      </span>
      <span className="text-fg-muted">({count.format(reviewCount)} ratings)</span>
    </p>
  );
}
