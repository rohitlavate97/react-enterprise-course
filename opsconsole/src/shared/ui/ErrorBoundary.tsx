import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** What to render instead of the children after an error. */
  fallback: (props: { error: unknown; reset: () => void }) => ReactNode;
  /** Called after the error is caught: report it. */
  onError?: (error: unknown, info: ErrorInfo) => void;
  /** Called when the boundary resets: clear whatever caused the error. */
  onReset?: () => void;
  /** Reset automatically when any of these values change (e.g. a route param). */
  resetKeys?: readonly unknown[];
}

interface ErrorBoundaryState {
  // A flag, not `error !== null`: JavaScript can throw null or undefined.
  hasError: boolean;
  error: unknown;
}

/**
 * React still has no hook for catching render errors, so error boundaries
 * are class components. They catch errors thrown while rendering, in
 * lifecycle methods and effects of their children, and errors thrown by
 * Suspense (useSuspenseQuery). They do NOT catch errors in event handlers or
 * in async code that runs outside rendering.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    // Render phase: just record it. Side effects belong in componentDidCatch.
    return { hasError: true, error };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  override componentDidUpdate(previous: ErrorBoundaryProps): void {
    if (this.state.hasError && changed(previous.resetKeys, this.props.resetKeys)) this.reset();
  }

  reset = (): void => {
    this.props.onReset?.();
    this.setState({ hasError: false, error: null });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback({ error: this.state.error, reset: this.reset });
    }
    return this.props.children;
  }
}

function changed(a: readonly unknown[] = [], b: readonly unknown[] = []): boolean {
  return a.length !== b.length || a.some((value, index) => !Object.is(value, b[index]));
}
