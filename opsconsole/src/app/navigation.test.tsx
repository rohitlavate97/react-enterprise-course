import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SEED } from '@/mocks/data';
import { renderApp } from '@/test/renderApp';

function menuLabels() {
  return within(screen.getByRole('navigation', { name: 'Main' }))
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('permission-based navigation (permissions from /auth/me)', () => {
  it('shows administrators every section', async () => {
    await renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    expect(menuLabels()).toEqual(['Overview', 'Users', 'Roles', 'Audit log', 'Settings']);
  });

  it('shows viewers only what their permissions allow', async () => {
    await renderApp('/', { as: 'viewer' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    expect(menuLabels()).toEqual(['Overview', 'Users']);
    expect(screen.queryByRole('heading', { name: 'Recent activity' })).not.toBeInTheDocument();
  });

  it('answers a forbidden URL with a 403 inside the shell', async () => {
    await renderApp('/roles', { as: 'viewer' });
    expect(
      await screen.findByRole('heading', { name: 'You do not have access to this page' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('shows the API’s 404 for an unknown user inside the shell', async () => {
    await renderApp('/users/00000000-0000-4000-8000-000000009999', { as: 'admin' });
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('marks the current section and moves focus to the new page', async () => {
    const { user } = await renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    const nav = screen.getByRole('navigation', { name: 'Main' });
    await user.click(within(nav).getByRole('link', { name: 'Roles' }));
    await screen.findByRole('heading', { level: 1, name: 'Roles' });
    expect(within(nav).getByRole('link', { name: 'Roles' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('main')).toHaveFocus();
    // Roles and their permissions now come from GET /roles.
    expect(screen.getByRole('cell', { name: 'users:read' })).toBeInTheDocument();
  });

  it('builds breadcrumbs from the API’s data', async () => {
    await renderApp(`/users/${SEED.arjun}`, { as: 'admin' });
    const crumbs = await screen.findByRole('navigation', { name: 'Breadcrumb' });
    expect(within(crumbs).getByText('Arjun Mehta')).toHaveAttribute('aria-current', 'page');
  });
});
