import { setupWorker } from 'msw/browser';
import { handlers, setMockLatency } from '@/mocks/handlers';

/** Development only: a Service Worker answers /api/v1 requests in the browser. */
export async function startMockApi(): Promise<void> {
  setMockLatency(300);
  await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true });
}
