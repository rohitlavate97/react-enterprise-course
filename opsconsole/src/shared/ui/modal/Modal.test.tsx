import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '@/shared/components/Button';
import { Modal } from '@/shared/ui/modal';

function Example({ onConfirm = vi.fn() }: { onConfirm?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
        }}
      >
        Delete report
      </Button>
      <Modal open={open} onOpenChange={setOpen}>
        <Modal.Title>Delete report?</Modal.Title>
        <Modal.Description>This cannot be undone.</Modal.Description>
        <Modal.Footer>
          <Modal.Close />
          <Button variant="danger" onClick={onConfirm}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

describe('Modal', () => {
  it('opens as a dialog named by its title, with focus inside', async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete report' }));

    expect(screen.getByRole('dialog', { name: 'Delete report?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  });

  it.each([
    [
      'the Cancel button',
      (user: ReturnType<typeof userEvent.setup>) =>
        user.click(screen.getByRole('button', { name: 'Cancel' })),
    ],
    ['Escape', (user: ReturnType<typeof userEvent.setup>) => user.keyboard('{Escape}')],
    [
      'a backdrop click',
      (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole('dialog')),
    ],
  ])('closes with %s and returns focus to the opener', async (_how, closeIt) => {
    const user = userEvent.setup();
    render(<Example />);
    const opener = screen.getByRole('button', { name: 'Delete report' });
    await user.click(opener);

    await closeIt(user);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('does not close when clicking inside the content', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Delete report' }));
    await user.click(screen.getByText('This cannot be undone.'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('explains when a part is used outside <Modal>', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined); // React logs the error too
    expect(() => render(<Modal.Title>Orphan</Modal.Title>)).toThrow(
      '<Modal.Title> must be used inside <Modal>.',
    );
  });
});
