import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectionBar } from '@/features/employees/components/SelectionBar';

function renderBar(selectedCount: number) {
  const props = {
    onClearSelection: vi.fn(),
    onMarkExited: vi.fn(),
    onDelete: vi.fn(),
  };
  const utils = render(<SelectionBar selectedCount={selectedCount} {...props} />);
  return { ...props, ...utils, user: userEvent.setup() };
}

describe('SelectionBar', () => {
  it('shows nothing when no employees are selected', () => {
    renderBar(0);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('runs "Mark as exited" directly', async () => {
    const { user, onMarkExited } = renderBar(2);
    await user.click(screen.getByRole('button', { name: 'Mark as exited' }));
    expect(onMarkExited).toHaveBeenCalledTimes(1);
  });

  it('asks for confirmation before deleting', async () => {
    const { user, onDelete } = renderBar(3);

    await user.click(screen.getByRole('button', { name: 'Delete…' }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByText('Delete 3 employees? This cannot be undone.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete 3 employees' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('can cancel the confirmation', async () => {
    const { user, onDelete } = renderBar(1);
    await user.click(screen.getByRole('button', { name: 'Delete…' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByText('1 employee selected')).toBeInTheDocument();
  });

  it('forgets a pending confirmation when the selection is emptied', async () => {
    const { user, rerender, onClearSelection, onMarkExited, onDelete } = renderBar(2);
    await user.click(screen.getByRole('button', { name: 'Delete…' }));

    const props = { onClearSelection, onMarkExited, onDelete };
    rerender(<SelectionBar selectedCount={0} {...props} />);
    rerender(<SelectionBar selectedCount={1} {...props} />);

    // A fresh selection starts in the normal state, not mid-confirmation.
    expect(screen.getByText('1 employee selected')).toBeInTheDocument();
  });

  it('hides bulk actions in read-only mode', () => {
    render(<SelectionBar selectedCount={2} onClearSelection={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Mark as exited' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete…' })).not.toBeInTheDocument();
  });
});
