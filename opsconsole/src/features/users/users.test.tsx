import { screen, waitFor, within } from '@testing-library/react';
import { http as mockHttp } from 'msw';
import { describe, expect, it } from 'vitest';
import { problem } from '@/mocks/handlers';
import { SEED } from '@/mocks/data';
import { server } from '@/mocks/node';
import { renderApp } from '@/test/renderApp';

/** Names in the table body (the header row has sort links too). */
function rowNames() {
  const [, body] = within(screen.getByRole('table', { name: 'Users' })).getAllByRole('rowgroup');
  if (!body) throw new Error('table body not found');
  return within(body)
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('users list: server-side pagination, sorting, filtering and search', () => {
  it('pages through 23 users, 10 at a time', async () => {
    const { user, location } = await renderApp('/users', { as: 'admin' });
    expect(await screen.findByText('Showing 1–10 of 23 users')).toBeInTheDocument();
    expect(rowNames()[0]).toBe('Aditya Kulkarni'); // sorted by name

    await user.click(screen.getByRole('link', { name: 'Page 3' }));

    expect(await screen.findByText('Showing 21–23 of 23 users')).toBeInTheDocument();
    expect(location()).toBe('/users?page=3');
    expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
  });

  it('sorts by clicking a column header, exposed with aria-sort', async () => {
    const { user, location } = await renderApp('/users?page=2', { as: 'admin' });
    await screen.findByText('Showing 11–20 of 23 users');
    const nameHeader = screen.getByRole('columnheader', { name: /Name/ });
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');

    await user.click(within(nameHeader).getByRole('link'));

    await waitFor(() => {
      expect(location()).toBe('/users?sort=fullName%2Cdesc'); // back to page 1
    });
    await waitFor(() => {
      expect(rowNames()[0]).toBe('Yash Patil');
    });
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
  });

  it('filters by role and status, keeping the sort', async () => {
    const { user, location } = await renderApp('/users?sort=lastActiveAt,desc', { as: 'admin' });
    await screen.findByText('Showing 1–10 of 23 users');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Role' }), 'OPERATOR');
    await waitFor(() => {
      expect(location()).toBe('/users?sort=lastActiveAt%2Cdesc&q=&role=OPERATOR&status=');
    });
    expect(await screen.findByText(/of 8 users$/)).toBeInTheDocument();
  });

  it('searches after the user stops typing (debounced)', async () => {
    const { user, location } = await renderApp('/users', { as: 'viewer' });
    await user.type(await screen.findByRole('searchbox', { name: 'Search' }), 'sneha');
    await waitFor(() => {
      expect(rowNames()).toEqual(['Sneha Patil']);
    });
    expect(location()).toBe('/users?q=sneha&role=&status=');
  });
});

describe('user detail: optimistic mutation', () => {
  it('shows the new status immediately and updates the audit log', async () => {
    const { user } = await renderApp(`/users/${SEED.arjun}`, { as: 'admin' });
    await user.click(await screen.findByRole('button', { name: 'Suspend user' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Suspend user' }),
    );

    expect(await screen.findByText('Arjun Mehta is now suspended.')).toBeInTheDocument();
    expect(screen.getByText('Suspended')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Audit log' }));
    expect(await screen.findByRole('cell', { name: 'Suspended Arjun Mehta' })).toBeInTheDocument();
  });

  it('rolls back and explains when the server refuses', async () => {
    const { user } = await renderApp(`/users/${SEED.arjun}`, { as: 'admin' });
    server.use(
      mockHttp.patch('/api/v1/users/:id', () =>
        problem(409, 'Conflict', 'User has open approvals.'),
      ),
    );
    await user.click(await screen.findByRole('button', { name: 'Suspend user' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Suspend user' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /User has open approvals\. \(reference [\w-]{16}\)/,
    );
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Suspend user' })).toBeInTheDocument();
  });

  it('offers no action to viewers', async () => {
    await renderApp(`/users/${SEED.arjun}`, { as: 'viewer' });
    await screen.findByRole('heading', { level: 1, name: 'Arjun Mehta' });
    expect(screen.queryByRole('button', { name: /Suspend|Reactivate/ })).not.toBeInTheDocument();
  });
});
