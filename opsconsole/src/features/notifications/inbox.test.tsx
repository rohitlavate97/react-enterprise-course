import { screen, within } from '@testing-library/react';
import { http as mockHttp } from 'msw';
import { describe, expect, it } from 'vitest';
import { SEED } from '@/mocks/data';
import { server } from '@/mocks/node';
import { renderApp } from '@/test/renderApp';

describe('notification centre', () => {
  it('loads the inbox once, even under Strict Mode', async () => {
    let requests = 0;
    server.use(
      mockHttp.get('/api/v1/notifications', () => {
        requests += 1;
      }),
    );
    await renderApp('/', { as: 'viewer' });
    expect(
      await screen.findByRole('button', { name: 'Notifications, 2 unread' }),
    ).toBeInTheDocument();
    expect(requests).toBe(1);
  });

  it('shows items and marks them as read', async () => {
    const { user } = await renderApp('/', { as: 'viewer' });
    await user.click(await screen.findByRole('button', { name: 'Notifications, 2 unread' }));
    const inbox = screen.getByRole('region', { name: 'Notification inbox' });
    expect(within(inbox).getAllByRole('listitem')).toHaveLength(3);

    await user.click(
      within(inbox).getByRole('button', { name: 'Mark as read: Nightly backup completed' }),
    );
    expect(screen.getByRole('button', { name: 'Notifications, 1 unread' })).toBeInTheDocument();

    await user.click(within(inbox).getByRole('button', { name: 'Mark all as read' }));
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
    const markAll = within(inbox).getByRole('button', { name: 'Mark all as read' });
    expect(markAll).toHaveAttribute('aria-disabled', 'true');
    expect(markAll).toHaveFocus(); // still focused: keyboard users are not dropped to <body>
  });

  it('closes with Escape and returns focus to the bell', async () => {
    const { user } = await renderApp('/', { as: 'viewer' });
    const bell = await screen.findByRole('button', { name: 'Notifications, 2 unread' });
    await user.click(bell);
    await user.click(screen.getByRole('button', { name: 'Mark all as read' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Notification inbox' })).not.toBeInTheDocument();
    expect(bell).toHaveFocus();
  });

  it('collects app events: a status change lands in the inbox and as a toast', async () => {
    const { user } = await renderApp(`/users/${SEED.arjun}`, { as: 'admin' });
    await screen.findByRole('button', { name: 'Notifications, 2 unread' });
    await user.click(await screen.findByRole('button', { name: 'Suspend user' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Suspend user' }),
    );

    expect(
      await screen.findByRole('button', { name: 'Notifications, 3 unread' }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Notifications' })).getByText(
        'Arjun Mehta is now suspended.',
      ),
    ).toBeInTheDocument();
  });
});
