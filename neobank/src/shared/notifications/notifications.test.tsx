import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/shared/i18n/LocaleProvider';
import { NotificationBell } from '@/shared/notifications/NotificationBell';
import { notify } from '@/shared/notifications/notificationStore';
import { Toaster } from '@/shared/notifications/Toaster';

function renderUi() {
  const router = createMemoryRouter([
    {
      path: '/',
      element: (
        <>
          <NotificationBell />
          <Toaster />
        </>
      ),
    },
  ]);
  render(
    <LocaleProvider storageKey={null}>
      <RouterProvider router={router} />
    </LocaleProvider>,
  );
}

describe('toasts and the notification centre', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('dismisses success toasts after 6 s, but not while hovered', () => {
    renderUi();
    act(() => {
      notify({ title: 'Export ready', tone: 'success' });
    });
    const polite = document.querySelector<HTMLElement>('[aria-live="polite"]');
    if (!polite) throw new Error('no polite region');
    const toast = within(polite)
      .getByText('Export ready')
      .closest('div[class*="pointer-events-auto"]');
    if (!toast) throw new Error('no toast');
    fireEvent.mouseEnter(toast);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(within(polite).getByText('Export ready')).toBeInTheDocument(); // paused
    fireEvent.mouseLeave(toast);
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(within(polite).queryByText('Export ready')).not.toBeInTheDocument();
  });

  it('keeps error toasts in an assertive region until dismissed', () => {
    renderUi();
    act(() => {
      notify({ title: 'Transfer failed', tone: 'error' });
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    const alert = screen.getByRole('alert');
    expect(within(alert).getByText('Transfer failed')).toBeInTheDocument();
    fireEvent.click(within(alert).getByRole('button', { name: 'Dismiss: Transfer failed' }));
    expect(within(alert).queryByText('Transfer failed')).not.toBeInTheDocument();
  });

  it('keeps the history, with the unread count in the button’s name', () => {
    renderUi();
    act(() => {
      notify({ title: 'A', tone: 'info' }, { toast: false });
      notify({ title: 'B', tone: 'success' }, { toast: false });
    });
    expect(screen.getByRole('button', { name: 'Notifications, 2 unread' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Notifications, 2 unread' })); // opens the panel
    expect(screen.getAllByText('Unread')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Mark all as read' }));
    expect(screen.getByRole('button', { name: 'Notifications, 0 unread' })).toBeInTheDocument();
  });
});
