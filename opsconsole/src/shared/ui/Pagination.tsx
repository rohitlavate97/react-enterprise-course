import { Link, useSearchParams } from 'react-router';

interface PaginationProps {
  /** 1-based current page. */
  page: number;
  pageCount: number;
  label: string;
}

/**
 * Pages as links: each has a URL that can be opened in a new tab or shared.
 * Every other search param (filters, sort) is kept.
 */
export function Pagination({ page, pageCount, label }: PaginationProps) {
  const [searchParams] = useSearchParams();
  if (pageCount <= 1) return null;

  function toPage(target: number): string {
    const params = new URLSearchParams(searchParams);
    if (target === 1) params.delete('page');
    else params.set('page', String(target));
    const query = params.toString();
    return query === '' ? '.' : `?${query}`;
  }

  const item = 'rounded px-3 py-1 text-sm';
  const link = `${item} hover:bg-slate-100 dark:hover:bg-slate-800`;
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          {page > 1 ? (
            <Link to={toPage(page - 1)} className={link}>
              Previous
            </Link>
          ) : (
            <span aria-disabled="true" className={`${item} opacity-40`}>
              Previous
            </span>
          )}
        </li>
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <li key={number}>
            <Link
              to={toPage(number)}
              aria-label={`Page ${String(number)}`}
              aria-current={number === page ? 'page' : undefined}
              className={`${link} ${number === page ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300' : ''}`}
            >
              {number}
            </Link>
          </li>
        ))}
        <li>
          {page < pageCount ? (
            <Link to={toPage(page + 1)} className={link}>
              Next
            </Link>
          ) : (
            <span aria-disabled="true" className={`${item} opacity-40`}>
              Next
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
