import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';

let shouldThrow = true;
function Fragile() {
  if (shouldThrow) throw new Error('Widget exploded');
  return <p>Widget content</p>;
}

const fallback = ({ error, reset }: { error: unknown; reset: () => void }) => (
  <div>
    <p role="alert">{error instanceof Error ? error.message : 'Unknown error'}</p>
    <button type="button" onClick={reset}>
      Try again
    </button>
  </div>
);

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldThrow = true;
    // React reports caught render errors to console.error; keep test output readable.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the fallback instead of crashing, and reports the error', () => {
    const onError = vi.fn();
    render(
      <>
        <h1>Page still here</h1>
        <ErrorBoundary fallback={fallback} onError={onError}>
          <Fragile />
        </ErrorBoundary>
      </>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Widget exploded');
    expect(screen.getByRole('heading', { name: 'Page still here' })).toBeInTheDocument();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Widget exploded' }),
      expect.objectContaining({ componentStack: expect.stringContaining('Fragile') as string }),
    );
  });

  it('renders the children again after reset, calling onReset', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    render(
      <ErrorBoundary fallback={fallback} onReset={onReset}>
        <Fragile />
      </ErrorBoundary>,
    );
    shouldThrow = false; // the cause is fixed
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Widget content')).toBeInTheDocument();
    expect(onReset).toHaveBeenCalledOnce();
  });

  it('resets automatically when a reset key changes', async () => {
    const user = userEvent.setup();
    function Page() {
      const [id, setId] = useState(1);
      return (
        <>
          <button
            type="button"
            onClick={() => {
              shouldThrow = false;
              setId(2);
            }}
          >
            Next record
          </button>
          <ErrorBoundary fallback={fallback} resetKeys={[id]}>
            <Fragile />
          </ErrorBoundary>
        </>
      );
    }
    render(<Page />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next record' }));
    expect(screen.getByText('Widget content')).toBeInTheDocument();
  });

  it('does not catch errors thrown in event handlers', async () => {
    const user = userEvent.setup();
    const thrown: unknown[] = [];
    const onWindowError = (event: ErrorEvent) => {
      thrown.push(event.error);
      event.preventDefault();
    };
    window.addEventListener('error', onWindowError);
    render(
      <ErrorBoundary fallback={fallback}>
        <button
          type="button"
          onClick={() => {
            throw new Error('Click failed');
          }}
        >
          Export
        </button>
      </ErrorBoundary>,
    );
    await user.click(screen.getByRole('button', { name: 'Export' }));
    window.removeEventListener('error', onWindowError);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument(); // no fallback
    expect(thrown).toEqual([expect.objectContaining({ message: 'Click failed' })]);
  });
});
