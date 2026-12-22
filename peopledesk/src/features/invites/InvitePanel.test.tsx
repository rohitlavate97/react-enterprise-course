import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InvitePanel } from '@/features/invites/InvitePanel';
import { InviteRejectedError, type Invite, type InviteInput } from '@/features/invites/invites';

/** A send function whose result the test decides, and when. */
function controlledSend() {
  let settle: { resolve: (invite: Invite) => void; reject: (error: Error) => void } | null = null;
  const send = vi.fn(
    (input: InviteInput) =>
      new Promise<Invite>((resolve, reject) => {
        settle = { resolve, reject };
        expect(input.email).not.toBe(''); // the action sends parsed input only
      }),
  );
  return {
    send,
    resolve: (invite: Invite) => settle?.resolve(invite),
    reject: (error: Error) => settle?.reject(error),
  };
}

function setup() {
  const user = userEvent.setup();
  const controlled = controlledSend();
  render(<InvitePanel send={controlled.send} />);
  const email = () => screen.getByRole('textbox', { name: 'Work e-mail' });
  return { user, email, ...controlled };
}

describe('InvitePanel', () => {
  it('validates on submit without calling the server', async () => {
    const { user, email, send } = setup();
    await user.type(email(), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Send invite' }));

    expect(await screen.findByText('Enter a valid e-mail address.')).toBeInTheDocument();
    expect(email()).toHaveAttribute('aria-invalid', 'true');
    expect(email()).toHaveValue('not-an-email'); // echoed back after the reset
    expect(send).not.toHaveBeenCalled();
  });

  it('shows the invitation optimistically, then confirms it', async () => {
    const { user, email, send, resolve } = setup();
    await user.type(email(), ' Meera@PeopleDesk.dev ');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Role' }), 'MANAGER');
    await user.click(screen.getByRole('button', { name: 'Send invite' }));

    // While the server works: pending button and optimistic row.
    expect(await screen.findByRole('button', { name: 'Sending…' })).toBeDisabled();
    const list = screen.getByRole('list', { name: 'Invitations' });
    expect(within(list).getByText('meera@peopledesk.dev · Manager')).toBeInTheDocument();
    expect(within(list).getByText('Sending…')).toBeInTheDocument();
    expect(send).toHaveBeenCalledWith({ email: 'meera@peopledesk.dev', role: 'MANAGER' });

    resolve({ id: 'inv-1', email: 'meera@peopledesk.dev', role: 'MANAGER' });

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Invitation sent to meera@peopledesk.dev.',
    );
    expect(within(list).getByText('Sent')).toBeInTheDocument();
    expect(email()).toHaveValue(''); // form reset after success
  });

  it('rolls back the optimistic row and keeps the input when the server refuses', async () => {
    const { user, email, reject } = setup();
    await user.type(email(), 'friend@gmail.com');
    await user.click(screen.getByRole('button', { name: 'Send invite' }));
    expect(await screen.findByText('friend@gmail.com · Employee')).toBeInTheDocument();

    reject(new InviteRejectedError('Only @peopledesk.dev addresses can be invited.'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Only @peopledesk.dev addresses can be invited.',
    );
    expect(screen.queryByRole('list', { name: 'Invitations' })).not.toBeInTheDocument();
    expect(email()).toHaveValue('friend@gmail.com');
  });
});
