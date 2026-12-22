import { QueryClient } from '@tanstack/react-query';

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      // Loaders refetch on navigation anyway; 30 s avoids refetching on every
      // click between pages. Phase 10 tunes this per query.
      queries: { staleTime: 30_000 },
    },
  });
}
