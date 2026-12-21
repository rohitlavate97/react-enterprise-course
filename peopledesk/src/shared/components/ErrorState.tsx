import { Button } from '@/shared/components/Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  /** When provided, a "Try again" button is shown. */
  onRetry?: () => void;
}

/**
 * Shown when loading failed. role="alert" makes screen readers announce it
 * immediately, because the user is waiting for content that will not arrive.
 */
export function ErrorState({ title = 'Something went wrong', message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-6 py-8 text-center">
      <p className="font-semibold text-red-800">{title}</p>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
