import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { findUserById, resetDb, setLatency } from '@/api/mockDb';
import { createRoutes } from '@/app/routes';
import { setSessionForTesting } from '@/features/auth/session';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

/** Seed users by role: Priya (admin), Arjun (operator), Fatima (viewer). */
const SEED_USER = { admin: 'u-01', operator: 'u-02', viewer: 'u-05' } as const;

interface RenderAppOptions {
  /** Who is signed in; omit for a signed-out visitor. */
  as?: keyof typeof SEED_USER;
}

/**
 * Renders the real route tree (middleware, loaders, actions, error pages) in a
 * memory router, with fresh data and a fresh query cache for every test.
 */
export function renderApp(path: string, { as }: RenderAppOptions = {}) {
  resetDb();
  setLatency(0);
  setSessionForTesting(as ? findUserById(SEED_USER[as]) : null);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
  });
  const router = createMemoryRouter(createRoutes(queryClient), { initialEntries: [path] });
  const user = userEvent.setup();
  render(
    <ThemeProvider storageKey={null}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>,
  );
  /** Current URL as path + query, for assertions. */
  const location = () => `${router.state.location.pathname}${router.state.location.search}`;
  return { router, user, queryClient, location };
}
