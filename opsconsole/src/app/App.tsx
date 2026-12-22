import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import type { DataRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

interface AppProps {
  router: DataRouter;
  queryClient: QueryClient;
}

/** Providers around the router. main.tsx creates the router and the client. */
export function App({ router, queryClient }: AppProps) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
