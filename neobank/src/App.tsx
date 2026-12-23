import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import type { DataRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { LocaleProvider } from '@/shared/i18n/LocaleProvider';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

interface AppProps {
  queryClient: QueryClient;
  router: DataRouter;
  /** Tests pass null so nothing leaks between them through localStorage. */
  storageKeys?: { theme: string | null; locale: string | null };
}

export function App({ queryClient, router, storageKeys }: AppProps) {
  return (
    <ThemeProvider {...(storageKeys && { storageKey: storageKeys.theme })}>
      <LocaleProvider {...(storageKeys && { storageKey: storageKeys.locale })}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
