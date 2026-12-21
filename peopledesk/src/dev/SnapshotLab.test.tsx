import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SnapshotLab } from '@/dev/SnapshotLab';

describe('SnapshotLab', () => {
  // The lab logs every render on purpose; keep the test output quiet.
  vi.spyOn(console, 'info').mockImplementation(() => undefined);

  it('setCount(count + 1) three times adds only 1', async () => {
    const user = userEvent.setup();
    render(<SnapshotLab />);
    await user.click(screen.getByRole('button', { name: '+3 with setCount(count + 1)' }));
    expect(screen.getByText('Count: 1')).toBeInTheDocument();
  });

  it('updater functions add 3', async () => {
    const user = userEvent.setup();
    render(<SnapshotLab />);
    await user.click(screen.getByRole('button', { name: '+3 with updater functions' }));
    expect(screen.getByText('Count: 3')).toBeInTheDocument();
  });

  it('reading state right after setting it gives the old value', async () => {
    const user = userEvent.setup();
    render(<SnapshotLab />);
    await user.click(screen.getByRole('button', { name: '+1 and log count' }));
    expect(screen.getByText('Count: 1')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument(); // the logged snapshot
  });
});
