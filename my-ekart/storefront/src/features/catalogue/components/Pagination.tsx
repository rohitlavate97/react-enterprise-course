import Link from 'next/link';
import { filtersToQuery, type ProductFilters } from '@/features/catalogue/filters';

export function Pagination({
  basePath,
  filters,
  totalPages,
}: {
  basePath: string;
  filters: ProductFilters;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const href = (page: number) => `${basePath}${filtersToQuery({ ...filters, page })}`;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-1">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <Link
          key={page}
          href={href(page)}
          aria-current={page === filters.page ? 'page' : undefined}
          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-control border border-line bg-surface text-sm aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg"
        >
          {page}
        </Link>
      ))}
    </nav>
  );
}
