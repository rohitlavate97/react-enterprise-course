import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import type { DataRouter } from 'react-router';
import type { AppStore } from '@/app/store';
import { RouterProvider } from 'react-router/dom';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

// Query Devtools in development only; the import is removed from production builds.
const QueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((module) => ({
        default: module.ReactQueryDevtools,
      })),
    )
  : () => null;

interface AppProps {
  router: DataRouter;
  queryClient: QueryClient;
  store: AppStore;
}

/**
 * Four kinds of state, four homes: the theme (React context), server data
 * (TanStack Query), app-wide client workflows (Redux), and, needing no
 * provider at all, the Zustand stores for preferences and the session.
 */
export function App({ router, queryClient, store }: AppProps) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <ReduxProvider store={store}>
          <RouterProvider router={router} />
        </ReduxProvider>
        <Suspense>
          <QueryDevtools buttonPosition="bottom-left" />
        </Suspense>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
