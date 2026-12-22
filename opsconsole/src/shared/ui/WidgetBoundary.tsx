import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Suspense, type ReactNode } from 'react';
import { ApiError } from '@/api/errors';
import { Button } from '@/shared/components/Button';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { WidgetSkeleton } from '@/shared/ui/Skeleton';

interface WidgetBoundaryProps {
  /** The widget's name, used in loading and error messages. */
  title: string;
  children: ReactNode;
  /** A placeholder shaped like the content; defaults to a generic card. */
  skeleton?: ReactNode;
}

/**
 * One widget's loading and failure, contained: a skeleton while it suspends,
 * an inline error with "Try again" if it fails, and the rest of the page
 * keeps working. QueryErrorResetBoundary makes "Try again" refetch the failed
 * queries instead of re-throwing the cached error.
 */
export function WidgetBoundary({ title, children, skeleton }: WidgetBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallback={({ error, reset: retry }) => (
            <WidgetError title={title} error={error} onRetry={retry} />
          )}
        >
          <Suspense fallback={skeleton ?? <WidgetSkeleton label={title} />}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}

function WidgetError({
  title,
  error,
  onRetry,
}: {
  title: string;
  error: unknown;
  onRetry: () => void;
}) {
  // Only API errors carry messages written for users; anything else is a bug.
  const message =
    error instanceof ApiError ? error.message : 'Something went wrong while showing this.';
  return (
    <section
      aria-label={title}
      className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm dark:border-red-900 dark:bg-red-950/40"
    >
      <div role="alert">
        <p className="font-medium">{`${title} could not be loaded.`}</p>
        <p className="text-slate-700 dark:text-slate-300">
          {message}
          {error instanceof ApiError &&
            error.traceId !== undefined &&
            ` (reference ${error.traceId})`}
        </p>
      </div>
      <Button className="mt-3" variant="secondary" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </section>
  );
}
