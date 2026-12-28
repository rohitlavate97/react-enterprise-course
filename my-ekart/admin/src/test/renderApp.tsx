import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { createMemoryRouter } from 'react-router';
import { App } from '@/App';
import { createRoutes } from '@/app/routes';
import { signIn } from '@/features/auth';

export const STAFF_EMAIL = {
  ADMIN: 'admin@ekart.dev',
  CATALOG_MANAGER: 'meera@ekart.dev',
  CATALOG_EDITOR: 'kabir@ekart.dev',
  SUPPORT: 'sana@ekart.dev',
} as const;

export type Role = keyof typeof STAFF_EMAIL;

/** Signs in through the real mock API (so the token is a real one), then renders. */
export async function renderApp(path = '/', role?: Role) {
  if (role) await signIn(STAFF_EMAIL[role], 'admin-demo-2026');
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(createRoutes(), { initialEntries: [path] });
  const user = userEvent.setup();
  render(
    <StrictMode>
      <App queryClient={queryClient} router={router} />
    </StrictMode>,
  );
  return { user, router, queryClient };
}
