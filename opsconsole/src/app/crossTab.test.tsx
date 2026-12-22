import { act, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { logout } from '@/api/endpoints';
import { AUTH_CHANNEL_NAME } from '@/features/auth/authChannel';
import { renderApp } from '@/test/renderApp';

/** Stands in for another tab: same channel name, different BroadcastChannel object. */
function otherTab() {
  const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
  const received: unknown[] = [];
  channel.addEventListener('message', (event: MessageEvent<unknown>) => received.push(event.data));
  return { channel, received };
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('session across tabs', () => {
  it('signs this tab out when another tab signs out, dropping user data', async () => {
    const { store, queryClient } = await renderApp('/', { as: 'admin' });
    await screen.findByRole('button', { name: 'Notifications, 2 unread' });
    const tab = otherTab();

    // What the other tab does: revoke the session on the server (which clears
    // the cookies every tab shares), then announce it.
    await act(async () => {
      await logout();
      tab.channel.postMessage({ type: 'signed-out' });
      await tick();
    });

    expect(await screen.findByText('You signed out in another tab.')).toBeInTheDocument();
    expect(store.getState().notifications.ids).toEqual([]);
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    tab.channel.close();
  });

  it('ignores messages of the wrong shape', async () => {
    await renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    const tab = otherTab();
    await act(async () => {
      tab.channel.postMessage({ type: 'sign-everyone-out-please' });
      tab.channel.postMessage('signed-out');
      await tick();
    });
    expect(screen.getByRole('heading', { name: 'Operations overview' })).toBeInTheDocument();
    tab.channel.close();
  });

  it('tells the other tabs when signing out here', async () => {
    const { user } = await renderApp('/', { as: 'admin' });
    await screen.findByRole('heading', { name: 'Operations overview' });
    const tab = otherTab();
    await user.click(screen.getByRole('button', { name: /Priya Nair/ }));
    await user.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Sign out' }));
    await screen.findByRole('heading', { name: 'Sign in to OpsConsole' });
    await act(tick);
    expect(tab.received).toEqual([{ type: 'signed-out' }]);
    tab.channel.close();
  });
});

describe('display preferences', () => {
  it('applies compact density from Settings to tables', async () => {
    const { user } = await renderApp('/settings', { as: 'admin' });
    await user.click(await screen.findByRole('radio', { name: 'Compact' }));
    await user.click(
      within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Users' }),
    );
    const cell = await screen.findByRole('cell', { name: /Arjun Mehta/ });
    expect(cell).toHaveClass('py-1.5');
  });
});
