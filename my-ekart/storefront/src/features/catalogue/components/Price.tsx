import { discountPercent, formatPrice, type Paise } from '@/shared/lib/money';
import { cn } from '@/shared/lib/cn';

export function Price({
  price,
  mrp,
  size = 'md',
}: {
  price: Paise;
  mrp: Paise;
  size?: 'md' | 'lg';
}) {
  const off = discountPercent(price, mrp);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={cn('font-semibold', size === 'lg' ? 'text-3xl' : 'text-lg')}>
        {formatPrice(price)}
      </span>
      {off !== null && (
        <>
          <span className="text-sm text-fg-muted">
            M.R.P. <s>{formatPrice(mrp)}</s>
          </span>
          <span className="text-sm font-semibold text-positive">{off}% off</span>
        </>
      )}
    </p>
  );
}
