import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { onSessionExpired } from '@/api/http';
import { App } from '@/app/App';
import { createQueryClient } from '@/app/queryClient';
import { createRoutes } from '@/app/routes';
import './index.css';

async function start() {
  // Mock API (MSW) when enabled: development by default, demo builds on request.
  // The dynamic import keeps MSW out of production bundles that do not use it.
  if (import.meta.env.VITE_API_MOCKING === 'true') {
    const { startMockApi } = await import('@/mocks/browser');
    await startMockApi();
  }

  const root = document.getElementById('root');
  if (!root) throw new Error('Missing #root element in index.html');

  const queryClient = createQueryClient();
  const router = createBrowserRouter(createRoutes(queryClient));

  // A refresh failed mid-session: drop cached data and go to sign-in, then back.
  onSessionExpired(() => {
    queryClient.clear();
    const { pathname, search } = router.state.location;
    void router.navigate(
      `/login?expired=1&redirectTo=${encodeURIComponent(`${pathname}${search}`)}`,
    );
  });

  createRoot(root).render(
    <StrictMode>
      <App router={router} queryClient={queryClient} />
    </StrictMode>,
  );
}

void start();
