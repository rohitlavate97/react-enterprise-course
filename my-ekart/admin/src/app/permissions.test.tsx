import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp, type Role } from '@/test/renderApp';

/**
 * The permission matrix, one row per role: which menu items each role sees.
 * A change to ROLE_PERMISSIONS that is not meant shows up here as a failed
 * row, in a pull request, before it reaches staff.
 */
const MATRIX: Record<Role, string[]> = {
  ADMIN: ['Products', 'Orders', 'Audit log', 'Staff'],
  CATALOG_MANAGER: ['Products', 'Orders', 'Audit log'],
  CATALOG_EDITOR: ['Products'],
  SUPPORT: ['Products', 'Orders'],
};

describe('navigation by role', () => {
  it.each(Object.entries(MATRIX))('%s sees %j', async (role, expected) => {
    await renderApp('/', role as Role);
    const nav = await screen.findByRole('navigation', { name: 'Main' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(expected);
  });
});

describe('route guards', () => {
  it('sends a signed-out user to sign in and back afterwards', async () => {
    const { user, router } = await renderApp('/orders');
    expect(await screen.findByRole('heading', { name: 'My-Ekart Admin' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?next=%2Forders');
    await user.type(screen.getByLabelText('Email'), 'sana@ekart.dev');
    await user.type(screen.getByLabelText('Password'), 'admin-demo-2026');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Orders' })).toBeInTheDocument();
  });

  it('refuses a wrong password', async () => {
    const { user } = await renderApp('/login');
    await user.type(screen.getByLabelText('Email'), 'sana@ekart.dev');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'That email and password do not match.',
    );
  });

  it('ignores an off-site next parameter', async () => {
    const { user, router } = await renderApp('/login?next=//evil.example');
    await user.type(screen.getByLabelText('Email'), 'admin@ekart.dev');
    await user.type(screen.getByLabelText('Password'), 'admin-demo-2026');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByRole('heading', { name: /Welcome/ });
    expect(router.state.location.pathname).toBe('/');
  });

  it('shows "no access" when a role types a URL it may not open', async () => {
    await renderApp('/audit', 'SUPPORT');
    expect(
      await screen.findByRole('heading', { name: 'You do not have access to this page' }),
    ).toBeInTheDocument();
  });

  it('shows not found for an unknown page', async () => {
    await renderApp('/nope', 'ADMIN');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
