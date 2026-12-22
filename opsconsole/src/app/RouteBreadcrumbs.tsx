import { Link, useMatches } from 'react-router';
import { isRouteHandle } from '@/app/routeHandle';

/** Breadcrumbs built from the matched routes' `handle.crumb`. */
export function RouteBreadcrumbs() {
  const crumbs = useMatches().flatMap((match) => {
    if (!isRouteHandle(match.handle) || match.handle.crumb === undefined) return [];
    const { crumb } = match.handle;
    const label = typeof crumb === 'function' ? crumb(match.loaderData) : crumb;
    return [{ id: match.id, label, href: match.pathname }];
  });
  if (crumbs.length < 2) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={crumb.id} className="flex items-center gap-1">
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-medium text-slate-900 dark:text-slate-100"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link to={crumb.href} className="hover:underline">
                  {crumb.label}
                </Link>
              )}
              {!isLast && <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
