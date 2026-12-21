import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DirectoryToolbar } from '@/features/employees/components/DirectoryToolbar';
import { DEFAULT_FILTERS } from '@/features/employees/model/filtering';

function renderToolbar(resultCount = 8) {
  return render(
    <DirectoryToolbar
      filters={DEFAULT_FILTERS}
      onFiltersChange={vi.fn()}
      resultCount={resultCount}
      totalCount={8}
      canClear={false}
      onClear={vi.fn()}
    />,
  );
}

describe('DirectoryToolbar', () => {
  it('focuses the search box when "/" is pressed', async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.keyboard('/');

    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
  });

  it('announces the result count only after it settles', async () => {
    const { rerender } = renderToolbar(8);
    const props = {
      filters: DEFAULT_FILTERS,
      onFiltersChange: vi.fn(),
      totalCount: 8,
      canClear: false,
      onClear: vi.fn(),
    };
    rerender(<DirectoryToolbar {...props} resultCount={2} />);

    expect(screen.getByText('Showing 2 of 8')).toBeInTheDocument(); // visible text: immediate
    expect(screen.getByText('8 employees found')).toBeInTheDocument(); // announcement: not yet
    expect(await screen.findByText('2 employees found')).toBeInTheDocument(); // after 500 ms
  });
});
