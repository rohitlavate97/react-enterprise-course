import { useEffect } from 'react';
import { Link, useRouteError } from 'react-router';
import { reportError } from '@/shared/observability/monitoring';

/**
 * The global error boundary: any render or loader error under the root lands
 * here. It reports once (with the path, never the query string) and gives
 * the user a way out instead of a blank screen.
 */
export function RouteError() {
  const error = useRouteError();
  useEffect(() => {
    reportError(error, { feature: 'router', extra: { path: window.location.pathname } });
  }, [error]);
  return (
    <main className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-stone-600">
        The error has been reported. Reload the page or go back to the dashboard.
      </p>
      <Link to="/" className="mt-6 inline-block font-medium text-orange-700 underline">
        Back to the dashboard
      </Link>
    </main>
  );
}
