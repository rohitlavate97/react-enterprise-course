import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEMO_PASSWORD, getCurrentUser } from '@/features/auth/session';
import { renderApp } from '@/test/renderApp';

async function signIn(
  user: ReturnType<typeof renderApp>['user'],
  email: string,
  password = DEMO_PASSWORD,
) {
  await user.type(await screen.findByRole('textbox', { name: 'Work e-mail' }), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('authentication', () => {
  it('sends signed-out visitors to the login page and back to where they were going', async () => {
    const { user, location } = renderApp('/users?role=OPERATOR');

    await screen.findByRole('heading', { name: 'Sign in to OpsConsole' });
    expect(location()).toBe('/login?redirectTo=%2Fusers%3Frole%3DOPERATOR');
    expect(screen.getByText('Sign in to continue to the page you requested.')).toBeInTheDocument();

    await signIn(user, 'arjun.mehta@opsconsole.dev');

    expect(await screen.findByRole('heading', { level: 1, name: 'Users' })).toBeInTheDocument();
    expect(location()).toBe('/users?role=OPERATOR');
  });

  it('shows one generic error for a wrong password or a suspended account', async () => {
    const { user } = renderApp('/login');
    await signIn(user, 'arjun.mehta@opsconsole.dev', 'wrong');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The e-mail or password is incorrect',
    );

    await user.clear(screen.getByRole('textbox', { name: 'Work e-mail' }));
    await signIn(user, 'vikram.rao@opsconsole.dev'); // suspended
    expect(await screen.findByRole('alert')).toHaveTextContent('or the account is suspended');
    expect(getCurrentUser()).toBeNull();
  });

  it('refuses to redirect to another site after signing in', async () => {
    const { user, location } = renderApp('/login?redirectTo=https://evil.example/phish');
    await signIn(user, 'priya.nair@opsconsole.dev');
    await screen.findByRole('heading', { name: 'Operations overview' });
    expect(location()).toBe('/');
  });

  it('skips the login page for someone already signed in', async () => {
    const { location } = renderApp('/login', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    expect(location()).toBe('/');
  });

  it('signs out from the user menu and clears cached data', async () => {
    const { user, location, queryClient } = renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    expect(queryClient.getQueryCache().getAll().length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /Priya Nair/ }));
    await user.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Sign out' }));

    await screen.findByRole('heading', { name: 'Sign in to OpsConsole' });
    expect(location()).toBe('/login');
    expect(getCurrentUser()).toBeNull();
    await waitFor(() => {
      expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    });
  });
});
