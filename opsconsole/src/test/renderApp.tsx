import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { onTestFinished } from 'vitest';
import { createRoutes } from '@/app/routes';
import { wireSessionEvents } from '@/app/sessionEvents';
import { createAppStore } from '@/app/store';
import { Provider as ReduxProvider } from 'react-redux';
import { signIn } from '@/features/auth/session';
import { DEMO_PASSWORD } from '@/mocks/data';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

/** Seed users by role (see mocks/data.ts). */
export const SEED_EMAIL = {
  admin: 'priya.nair@opsconsole.dev',
  operator: 'arjun.mehta@opsconsole.dev',
  viewer: 'fatima.shaikh@opsconsole.dev',
} as const;

interface RenderAppOptions {
  /** Sign in through the real (mocked) API first; omit for a signed-out visitor. */
  as?: keyof typeof SEED_EMAIL;
}

/**
 * Renders the real route tree against the MSW mock API: real HTTP requests,
 * real tokens and cookies, a fresh query cache. Mirrors main.tsx.
 */
export async function renderApp(path: string, { as }: RenderAppOptions = {}) {
  if (as) await signIn(SEED_EMAIL[as], DEMO_PASSWORD);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
  });
  const router = createMemoryRouter(createRoutes(queryClient), { initialEntries: [path] });
  const store = createAppStore({ queryClient });
  const unsubscribe = wireSessionEvents({ router, queryClient, store });
  onTestFinished(() => {
    unsubscribe();
  });
  const user = userEvent.setup();
  // StrictMode as in main.tsx, so tests see the double renders and effects
  // that development sees (Phase 11 found a focus bug only Strict Mode showed).
  render(
    <StrictMode>
      <ThemeProvider storageKey={null}>
        <QueryClientProvider client={queryClient}>
          <ReduxProvider store={store}>
            <RouterProvider router={router} />
          </ReduxProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </StrictMode>,
  );
  const location = () => `${router.state.location.pathname}${router.state.location.search}`;
  return { router, user, queryClient, store, location };
}
