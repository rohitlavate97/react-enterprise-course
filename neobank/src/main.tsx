import { QueryClient } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { App } from '@/App';
import { createRoutes } from '@/app/routes';
import { reportWebVitals } from '@/app/webVitals';
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, loadMessages } from '@/shared/i18n/i18n';
import { readStoredLocale } from '@/shared/i18n/storedLocale';
import './index.css';

async function start() {
  const locale = readStoredLocale(LOCALE_STORAGE_KEY) ?? DEFAULT_LOCALE;
  // The mock API and the saved language's messages load in parallel.
  const [, messages] = await Promise.all([
    import.meta.env.VITE_API_MOCKING === 'true'
      ? import('@/mocks/browser').then(({ startMockApi }) => startMockApi())
      : Promise.resolve(),
    locale === DEFAULT_LOCALE ? Promise.resolve(undefined) : loadMessages(locale),
  ]);
  const root = document.getElementById('root');
  if (!root) throw new Error('Missing #root element in index.html');
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
  const router = createBrowserRouter(createRoutes(queryClient));
  createRoot(root).render(
    <StrictMode>
      <App
        queryClient={queryClient}
        router={router}
        {...(messages && { preloadedMessages: { [locale]: messages } })}
      />
    </StrictMode>,
  );
  reportWebVitals();
}

void start();
