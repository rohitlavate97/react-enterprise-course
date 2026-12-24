import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import type { DataRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import type { createI18n } from '@/shared/i18n/i18n';
import { LocaleProvider } from '@/shared/i18n/LocaleProvider';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

interface AppProps {
  queryClient: QueryClient;
  router: DataRouter;
  /** Tests pass null so nothing leaks between them through localStorage. */
  storageKeys?: { theme: string | null; locale: string | null };
  /** Messages for the saved language, loaded before the first render. */
  preloadedMessages?: Parameters<typeof createI18n>[1];
}

export function App({ queryClient, router, storageKeys, preloadedMessages }: AppProps) {
  return (
    <ThemeProvider {...(storageKeys && { storageKey: storageKeys.theme })}>
      <LocaleProvider
        {...(storageKeys && { storageKey: storageKeys.locale })}
        {...(preloadedMessages && { preloaded: preloadedMessages })}
      >
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
