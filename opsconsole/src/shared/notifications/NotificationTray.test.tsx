import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { NotificationTray } from '@/shared/notifications/NotificationTray';
import { notify } from '@/shared/notifications/notificationStore';

describe('NotificationTray', () => {
  it('renders into document.body through a portal, with a live region from the start', () => {
    const { container } = render(
      <div>
        <NotificationTray />
      </div>,
    );
    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(container).not.toContainElement(region);
    expect(region.parentElement).toBe(document.body);
    expect(within(region).getByRole('list')).toHaveAttribute('aria-live', 'polite');
  });

  it('shows notifications, announces errors as alerts, and dismisses', async () => {
    const user = userEvent.setup();
    render(<NotificationTray />);
    act(() => {
      notify({ tone: 'success', title: 'Arjun Mehta is now suspended.' });
      notify({ tone: 'error', title: 'Export failed.', message: 'Try again later.' });
    });

    expect(screen.getByText('Arjun Mehta is now suspended.')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Export failed.Try again later.');

    await user.click(screen.getByRole('button', { name: 'Dismiss: Export failed.' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
