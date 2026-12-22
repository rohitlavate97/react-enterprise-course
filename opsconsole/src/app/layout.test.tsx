import { act, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/renderApp';

describe('root layout', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('leaves focus alone on the first page, even under Strict Mode', async () => {
    await renderApp('/users', { as: 'admin' });
    await screen.findByRole('heading', { level: 1, name: 'Users' });
    expect(document.getElementById('main')).not.toHaveFocus();
  });

  it('moves focus to the main region after a client-side navigation', async () => {
    const { user } = await renderApp('/users', { as: 'admin' });
    await screen.findByRole('heading', { level: 1, name: 'Users' });
    await user.click(screen.getByRole('link', { name: 'Roles' }));
    await screen.findByRole('heading', { level: 1, name: 'Roles' });
    expect(document.getElementById('main')).toHaveFocus();
  });

  it('tells the user when the connection drops and returns', async () => {
    await renderApp('/', { as: 'viewer' });
    await screen.findByRole('heading', { level: 1, name: 'Operations overview' });
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText(/You are offline\./)).toBeInTheDocument();

    onLine.mockReturnValue(true);
    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.queryByText(/You are offline\./)).not.toBeInTheDocument();
  });

  it('confirms a status change in the notification tray', async () => {
    const { user } = await renderApp('/users', { as: 'admin' });
    await user.click(await screen.findByRole('link', { name: 'Arjun Mehta' }));
    await user.click(await screen.findByRole('button', { name: 'Suspend user' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Suspend user' }),
    );
    const tray = screen.getByRole('region', { name: 'Notifications' });
    expect(await screen.findByText('Arjun Mehta is now suspended.')).toBeInTheDocument();
    expect(tray).toHaveTextContent('Arjun Mehta is now suspended.');
  });
});
