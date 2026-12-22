import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DashboardPage } from '@/features/dashboard/DashboardPage';

function stat(label: string) {
  return screen.getByText(label).nextElementSibling;
}

describe('DashboardPage', () => {
  it('suspends a user through the actions menu and a confirmation', async () => {
    const user = userEvent.setup();
    render(<DashboardPage />);
    expect(stat('Active users')).toHaveTextContent('4');

    const trigger = screen.getByRole('button', { name: 'Actions for Arjun Mehta' });
    await user.click(trigger);
    await user.click(screen.getByRole('menuitem', { name: 'Suspend' }));

    const dialog = screen.getByRole('dialog', { name: 'Suspend Arjun Mehta?' });
    await user.click(within(dialog).getByRole('button', { name: 'Suspend user' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Arjun Mehta is now suspended.');
    expect(stat('Active users')).toHaveTextContent('3');
    expect(trigger).toHaveFocus(); // focus came back to where the user started
  });

  it('cancelling the confirmation changes nothing', async () => {
    const user = userEvent.setup();
    render(<DashboardPage />);
    await user.click(screen.getByRole('button', { name: 'Actions for Arjun Mehta' }));
    await user.click(screen.getByRole('menuitem', { name: 'Suspend' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(stat('Active users')).toHaveTextContent('4');
  });

  it('does not allow suspending administrators', async () => {
    const user = userEvent.setup();
    render(<DashboardPage />);
    await user.click(screen.getByRole('button', { name: 'Actions for Priya Nair' }));
    expect(screen.getByRole('menuitem', { name: 'Suspend' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('shows roles and the audit log in tabs', async () => {
    const user = userEvent.setup();
    render(<DashboardPage />);
    await user.click(screen.getByRole('tab', { name: 'Audit log' }));
    expect(screen.getByRole('tabpanel', { name: 'Audit log' })).toHaveTextContent(
      'Nightly backup completed',
    );
  });
});
