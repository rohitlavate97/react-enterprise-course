import type { ErrorInfo } from 'react';

type Severity = 'caught' | 'uncaught' | 'recoverable';

/**
 * One place where render errors go. createRoot's error options call it, so
 * every error caught by any boundary is reported exactly once. Phase 19 sends
 * these to the monitoring service; for now the console.
 */
export function reportError(severity: Severity, error: unknown, info?: ErrorInfo): void {
  console.error(`[${severity}]`, error, info?.componentStack ?? '');
}
