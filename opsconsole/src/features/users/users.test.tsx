import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

function rowNames() {
  const table = screen.getByRole('table', { name: 'Users' });
  return within(table)
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('users list', () => {
  it('keeps filters in the URL, and the back button restores them', async () => {
    const { user, location, router } = renderApp('/users', { as: 'admin' });
    await screen.findByRole('table', { name: 'Users' });
    expect(rowNames()).toHaveLength(5);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Role' }), 'OPERATOR');

    await waitFor(() => {
      expect(location()).toBe('/users?q=&role=OPERATOR&status=');
    });
    await waitFor(() => {
      expect(rowNames()).toEqual(['Arjun Mehta', 'Sneha Patil']);
    });
    expect(screen.getByRole('status')).toHaveTextContent('2 users');

    await router.navigate(-1);

    await waitFor(() => {
      expect(rowNames()).toHaveLength(5);
    });
    expect(screen.getByRole('combobox', { name: 'Role' })).toHaveValue('');
  });

  it('searches by name or e-mail and links to the detail page', async () => {
    const { user, location } = renderApp('/users', { as: 'viewer' });
    await user.type(await screen.findByRole('searchbox', { name: 'Search' }), 'sneha');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => {
      expect(rowNames()).toEqual(['Sneha Patil']);
    });
    await user.click(screen.getByRole('link', { name: 'Sneha Patil' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sneha Patil' }),
    ).toBeInTheDocument();
    expect(location()).toBe('/users/u-03');
  });

  it('shows a 404 for an unknown user id', async () => {
    renderApp('/users/u-99', { as: 'admin' });
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('user detail', () => {
  it('suspends a user through a fetcher and updates every view of the data', async () => {
    const { user } = renderApp('/users/u-02', { as: 'admin' });
    await user.click(await screen.findByRole('button', { name: 'Suspend user' }));
    const dialog = screen.getByRole('dialog', { name: 'Suspend Arjun Mehta?' });
    await user.click(within(dialog).getByRole('button', { name: 'Suspend user' }));

    expect(await screen.findByText('Arjun Mehta is now suspended.')).toBeInTheDocument();
    expect(screen.getByText('Suspended')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Reactivate user' })).toBeInTheDocument();

    // The audit log was invalidated, so it shows the new event.
    await user.click(screen.getByRole('link', { name: 'Audit log' }));
    const audit = await screen.findByRole('table', { name: 'Audit log' });
    expect(within(audit).getByText('Suspended Arjun Mehta')).toBeInTheDocument();
  });

  it('hides the action from viewers, and the action refuses them anyway', async () => {
    const { router } = renderApp('/users/u-02', { as: 'viewer' });
    await screen.findByRole('heading', { level: 1, name: 'Arjun Mehta' });
    expect(screen.queryByRole('button', { name: 'Suspend user' })).not.toBeInTheDocument();

    // A crafted request, as if sent without the UI.
    const formData = new FormData();
    formData.set('intent', 'suspend');
    await router.navigate('/users/u-02', { formMethod: 'post', formData });

    expect(
      await screen.findByRole('heading', { name: 'You do not have access to this page' }),
    ).toBeInTheDocument();
  });

  it('never offers to suspend administrators', async () => {
    renderApp('/users/u-01', { as: 'admin' });
    await screen.findByRole('heading', { level: 1, name: 'Priya Nair' });
    expect(screen.queryByRole('button', { name: /Suspend|Reactivate/ })).not.toBeInTheDocument();
  });
});
