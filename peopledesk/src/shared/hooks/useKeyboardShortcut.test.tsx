import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useKeyboardShortcut } from '@/shared/hooks/useKeyboardShortcut';

function Harness({ onTrigger }: { onTrigger: () => void }) {
  useKeyboardShortcut('/', onTrigger);
  return <input aria-label="Notes" />;
}

describe('useKeyboardShortcut', () => {
  it('fires when the key is pressed outside a form field', async () => {
    const user = userEvent.setup();
    const onTrigger = vi.fn();
    render(<Harness onTrigger={onTrigger} />);

    await user.keyboard('/');

    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it('does not fire while the user is typing in a field', async () => {
    const user = userEvent.setup();
    const onTrigger = vi.fn();
    render(<Harness onTrigger={onTrigger} />);

    await user.type(screen.getByRole('textbox', { name: 'Notes' }), 'a/b');

    expect(onTrigger).not.toHaveBeenCalled();
  });

  it('always calls the latest callback without re-subscribing', async () => {
    const user = userEvent.setup();
    const first = vi.fn();
    const second = vi.fn();
    const addSpy = vi.spyOn(document, 'addEventListener');
    const { rerender } = render(<Harness onTrigger={first} />);
    rerender(<Harness onTrigger={second} />);

    await user.keyboard('/');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(addSpy.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(1);
  });
});
