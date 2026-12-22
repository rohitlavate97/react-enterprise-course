import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

function menuLabels() {
  const nav = screen.getByRole('navigation', { name: 'Main' });
  return within(nav)
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('role-based navigation', () => {
  it('shows administrators every section', async () => {
    renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    expect(menuLabels()).toEqual(['Overview', 'Users', 'Roles', 'Audit log', 'Settings']);
  });

  it('shows viewers only what their role allows', async () => {
    renderApp('/', { as: 'viewer' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    expect(menuLabels()).toEqual(['Overview', 'Users']);
    // The overview does not load or show the audit log for them either.
    expect(screen.queryByRole('heading', { name: 'Recent activity' })).not.toBeInTheDocument();
  });

  it('answers a typed-in URL the role cannot open with a 403 inside the shell', async () => {
    renderApp('/roles', { as: 'viewer' });
    expect(
      await screen.findByRole('heading', { name: 'You do not have access to this page' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('shows a 404 inside the shell for unknown pages', async () => {
    renderApp('/no-such-page', { as: 'admin' });
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('marks the current section and moves focus to the new page', async () => {
    const { user } = renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await user.click(within(nav).getByRole('link', { name: 'Roles' }));

    await screen.findByRole('heading', { level: 1, name: 'Roles' });
    expect(within(nav).getByRole('link', { name: 'Roles' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('builds breadcrumbs from the matched routes', async () => {
    renderApp('/users/u-02', { as: 'admin' });
    const crumbs = await screen.findByRole('navigation', { name: 'Breadcrumb' });
    expect(
      within(crumbs)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Overview/', 'Users/', 'Arjun Mehta']);
    expect(within(crumbs).getByText('Arjun Mehta')).toHaveAttribute('aria-current', 'page');
  });
});
