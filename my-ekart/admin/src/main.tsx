import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { App } from '@/App';
import { createRoutes } from '@/app/routes';
import { ApiError } from '@/shared/api/http';
import { initMonitoring, reportError } from '@/shared/observability/monitoring';
import './index.css';

/** Expected API answers (validation, permission, conflict) are not bugs to report. */
const isExpected = (error: unknown) => error instanceof ApiError && error.status < 500;

async function start() {
  // Not awaited: the SDK loads in parallel; errors reported meanwhile queue.
  void initMonitoring({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    release: import.meta.env.VITE_RELEASE,
    environment: import.meta.env.MODE,
  });
  if (import.meta.env.VITE_API_MOCKING === 'true') {
    const { startMockApi } = await import('@/mocks/browser');
    await startMockApi();
  }
  const root = document.getElementById('root');
  if (!root) throw new Error('Missing #root element in index.html');
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { staleTime: 15_000, retry: (count, error) => !isExpected(error) && count < 2 },
    },
    // Global error handling for server state: one place reports every
    // unexpected failure, whichever feature made the request.
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (!isExpected(error))
          reportError(error, { feature: 'query', extra: { key: query.queryKey[0] } });
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        if (!isExpected(error)) reportError(error, { feature: 'mutation' });
      },
    }),
  });
  createRoot(root).render(
    <StrictMode>
      <App queryClient={queryClient} router={createBrowserRouter(createRoutes())} />
    </StrictMode>,
  );
}

void start();
