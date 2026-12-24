'use client';

/** Route-level error boundary: the header and footer stay usable. */
export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div role="alert" className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-fg-muted">
        Please try again. If it keeps happening, quote reference {error.digest ?? 'n/a'}.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 min-h-11 rounded-control bg-brand px-5 font-semibold text-brand-fg"
      >
        Try again
      </button>
    </div>
  );
}
