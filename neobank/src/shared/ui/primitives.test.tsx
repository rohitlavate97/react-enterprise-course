import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared/ui/cn';
import { Dialog } from '@/shared/ui/Dialog';
import { TextField } from '@/shared/ui/Field';

describe('cn', () => {
  it('lets later utilities win, including the design-token colours', () => {
    expect(cn('px-4 py-2', 'px-2')).toBe('py-2 px-2');
    expect(cn('bg-accent text-accent-fg', 'bg-surface')).toBe('text-accent-fg bg-surface');
    const hidden = Math.random() > 2; // a runtime false
    expect(cn('text-sm text-fg-muted', hidden && 'hidden', 'text-negative')).toBe(
      'text-sm text-negative',
    );
  });
});

describe('Button', () => {
  it('keeps focus while pending and ignores clicks', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Send</Button>);
    const button = screen.getByRole('button', { name: 'Send' });
    button.focus();
    rerender(
      <Button onClick={onClick} isPending>
        Send
      </Button>,
    );
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('TextField', () => {
  it('wires label, hint and error to the input', () => {
    render(<TextField label="Amount" hint="Two decimals at most" error="Enter an amount" />);
    const input = screen.getByRole('textbox', { name: 'Amount' });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Enter an amount Two decimals at most');
  });
});

describe('Dialog', () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
          }}
        >
          Open
        </button>
        <Dialog
          open={open}
          onClose={() => {
            setOpen(false);
          }}
          title="New transfer"
          description="Send money to a saved payee."
          closeLabel="Close"
        >
          <input aria-label="Amount" />
        </Dialog>
      </>
    );
  }

  it('is a named, described modal that closes on Escape and returns focus', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog', { name: 'New transfer' });
    expect(dialog).toHaveAccessibleDescription('Send money to a saved payee.');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
  });
});
