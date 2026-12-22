import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

interface ErrorCopy {
  title: string;
  message: string;
}

function describe(error: unknown): ErrorCopy {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return {
        title: 'Page not found',
        message: 'The page or record you asked for does not exist.',
      };
    }
    if (error.status === 403) {
      return {
        title: 'You do not have access to this page',
        message: 'Ask an administrator if you need this permission.',
      };
    }
    return { title: `Something went wrong (${String(error.status)})`, message: String(error.data) };
  }
  return {
    title: 'Something went wrong',
    message: 'An unexpected error occurred. Please try again.',
  };
}

/** Error element for routes: 404, 403 and unexpected errors. */
export function RouteErrorPage() {
  const error = useRouteError();
  const { title, message } = describe(error);
  if (!isRouteErrorResponse(error)) console.error(error); // Phase 19 reports this to Sentry
  return (
    <div className="mx-auto max-w-lg py-12 text-center">
      <title>{`${title} · OpsConsole`}</title>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">{message}</p>
      <Link
        to="/"
        className="mt-6 inline-block text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
      >
        Go to the overview
      </Link>
    </div>
  );
}
