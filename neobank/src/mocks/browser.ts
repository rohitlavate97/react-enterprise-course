import { setupWorker } from 'msw/browser';
import { startDemoTicker } from '@/mocks/demo';
import { handlers, setMockLatency } from '@/mocks/handlers';

export async function startMockApi(): Promise<void> {
  setMockLatency(300);
  await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true });
  startDemoTicker();
}
