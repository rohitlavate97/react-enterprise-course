import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { App } from '@/app/App';
import { createQueryClient } from '@/app/queryClient';
import { reportError } from '@/app/reportError';
import { wireSessionEvents } from '@/app/sessionEvents';
import { createAppStore } from '@/app/store';
import { syncPreferencesAcrossTabs } from '@/shared/preferences/preferencesStore';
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
  const store = createAppStore({ queryClient });
  const router = createBrowserRouter(createRoutes(queryClient));

  // Session end (sign-out, expiry, another tab) and cross-tab preferences.
  wireSessionEvents({ router, queryClient, store });
  syncPreferencesAcrossTabs();

  // React 19: one hook for each kind of render error. Providing onCaughtError
  // replaces React's own console logging for errors that boundaries caught.
  createRoot(root, {
    onCaughtError: (error, info) => {
      reportError('caught', error, info);
    },
    onUncaughtError: (error, info) => {
      reportError('uncaught', error, info);
    },
    onRecoverableError: (error, info) => {
      reportError('recoverable', error, info);
    },
  }).render(
    <StrictMode>
      <App router={router} queryClient={queryClient} store={store} />
    </StrictMode>,
  );
}

void start();
