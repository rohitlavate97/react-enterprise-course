import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getAccessToken } from '@/api/tokenStore';
import { getCurrentUser, resetSessionForTesting, restoreSession } from '@/features/auth/session';
import { expireAllAccessTokens, resetAuth } from '@/mocks/auth';
import { DEMO_PASSWORD } from '@/mocks/data';
import { renderApp } from '@/test/renderApp';

async function fillLogin(
  user: Awaited<ReturnType<typeof renderApp>>['user'],
  email: string,
  password = DEMO_PASSWORD,
) {
  await user.type(await screen.findByRole('textbox', { name: 'Work e-mail' }), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('authentication against the API', () => {
  it('signs in, stores the token in memory only, and returns to the requested page', async () => {
    const { user, location } = await renderApp('/users?role=OPERATOR');
    await screen.findByRole('heading', { name: 'Sign in to OpsConsole' });
    expect(location()).toBe('/login?redirectTo=%2Fusers%3Frole%3DOPERATOR');

    await fillLogin(user, 'arjun.mehta@opsconsole.dev');

    expect(await screen.findByRole('heading', { level: 1, name: 'Users' })).toBeInTheDocument();
    expect(location()).toBe('/users?role=OPERATOR');
    const token = getAccessToken();
    expect(token).toMatch(/^at_/);
    // The access token is in memory only: in no storage and no readable cookie.
    const stored = [window.localStorage, window.sessionStorage].flatMap((storage) =>
      Object.keys(storage).map((key) => storage.getItem(key) ?? ''),
    );
    expect(stored.some((value) => value.includes(token ?? '-'))).toBe(false);
    expect(document.cookie).not.toContain(token ?? '-');
  });

  it('shows the server’s single generic message for any failure', async () => {
    const { user } = await renderApp('/login');
    await fillLogin(user, 'arjun.mehta@opsconsole.dev', 'wrong');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The e-mail or password is incorrect',
    );
    await user.clear(screen.getByRole('textbox', { name: 'Work e-mail' }));
    await user.clear(screen.getByLabelText('Password'));
    await fillLogin(user, 'vikram.rao@opsconsole.dev'); // suspended
    expect(await screen.findByRole('alert')).toHaveTextContent('or the account is suspended');
  });

  it('refuses to redirect to another site after signing in', async () => {
    const { user, location } = await renderApp('/login?redirectTo=//evil.example');
    await fillLogin(user, 'priya.nair@opsconsole.dev');
    await screen.findByRole('heading', { name: 'Operations overview' });
    expect(location()).toBe('/');
  });

  it('restores the session after a reload from the httpOnly refresh cookie', async () => {
    const { location } = await renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    resetSessionForTesting(); // a reload: memory (token and user) is gone, the cookie is not
    expect(getCurrentUser()).toBeNull();

    expect(await restoreSession()).toMatchObject({ fullName: 'Priya Nair' });
    expect(getAccessToken()).toMatch(/^at_/);
    expect(location()).toBe('/');
  });

  it('sends the user to sign in when the session ends mid-use, then back', async () => {
    const { user, location } = await renderApp('/', { as: 'operator' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    // Wait for background requests (the inbox, Phase 12) to finish first:
    // one still in flight would hit the expiry before the click does.
    await screen.findByRole('button', { name: 'Notifications, 2 unread' });
    expireAllAccessTokens();
    resetAuth(); // the refresh token is revoked too (e.g. signed out on another device)

    await user.click(
      within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Users' }),
    );

    expect(
      await screen.findByText('Your session has expired. Please sign in again.'),
    ).toBeInTheDocument();
    expect(location()).toMatch(/^\/login\?expired=1&redirectTo=/);
  });

  it('signs out on the server and clears cached data', async () => {
    const { user, location, queryClient } = await renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    await user.click(screen.getByRole('button', { name: /Priya Nair/ }));
    await user.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Sign out' }));

    await screen.findByRole('heading', { name: 'Sign in to OpsConsole' });
    expect(location()).toBe('/login');
    await waitFor(() => {
      expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    });
    resetSessionForTesting();
    expect(await restoreSession()).toBeNull(); // the refresh token was revoked
  });
});
