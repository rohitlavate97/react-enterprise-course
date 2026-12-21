import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmployeeDirectoryView } from '@/features/employees/components/EmployeeDirectoryView';
import { DATA_AS_OF, EMPLOYEES } from '@/features/employees/data/employees.mock';

function renderSuccess() {
  render(
    <EmployeeDirectoryView state={{ status: 'success', data: EMPLOYEES }} asOf={DATA_AS_OF} />,
  );
  return { user: userEvent.setup() };
}

/** Names in table order, read from the row checkboxes' accessible names. */
function visibleNames() {
  const table = screen.getByRole('table', { name: 'All employees' });
  return within(table)
    .getAllByRole('checkbox', { name: /^Select (?!all)/ })
    .map((checkbox) => checkbox.getAttribute('aria-label')?.replace('Select ', ''));
}

describe('EmployeeDirectoryView – load states', () => {
  it('shows an accessible loading indicator while loading', () => {
    render(<EmployeeDirectoryView state={{ status: 'loading' }} asOf={DATA_AS_OF} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading employees…');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows the error and lets the user retry', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <EmployeeDirectoryView
        state={{ status: 'error', message: 'HTTP 503' }}
        asOf={DATA_AS_OF}
        onRetry={onRetry}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load employees');
    expect(screen.getByRole('alert')).toHaveTextContent('HTTP 503');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('explains an empty directory', () => {
    render(<EmployeeDirectoryView state={{ status: 'success', data: [] }} asOf={DATA_AS_OF} />);
    expect(screen.getByText('No employees yet')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});

describe('EmployeeDirectoryView – search, filter and sort', () => {
  it('sorts by name ascending by default', () => {
    renderSuccess();
    expect(visibleNames()).toEqual([
      'Arjun Mehta',
      'Asha Kulkarni',
      'Fatima Shaikh',
      'Meera Joshi',
      'Priya Nair',
      'Rahul Deshpande',
      'Sanjay Rao',
      'Vikram Patil',
    ]);
  });

  it('narrows the table as the user types and announces the count', async () => {
    const { user } = renderSuccess();

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'engineer');

    expect(visibleNames()).toEqual(['Asha Kulkarni', 'Meera Joshi']);
    expect(screen.getByText('Showing 2 of 8')).toBeInTheDocument();
  });

  it('filters by department and status together', async () => {
    const { user } = renderSuccess();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Department' }), 'ENGINEERING');
    expect(visibleNames()).toEqual(['Asha Kulkarni', 'Meera Joshi', 'Sanjay Rao']);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'EXITED');
    expect(visibleNames()).toEqual(['Sanjay Rao']);
  });

  it('shows a "no matches" state with a way out', async () => {
    const { user } = renderSuccess();

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'zzz');

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('No matching employees')).toBeInTheDocument();

    // Two "Clear filters" buttons exist: one in the toolbar, one in the empty state.
    const [, emptyStateClear] = screen.getAllByRole('button', { name: 'Clear filters' });
    if (!emptyStateClear) throw new Error('Expected a "Clear filters" button in the empty state');
    await user.click(emptyStateClear);
    expect(visibleNames()).toHaveLength(8);
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('');
  });

  it('toggles sort direction when the same header is clicked twice', async () => {
    const { user } = renderSuccess();
    const joinedHeader = screen.getByRole('columnheader', { name: 'Joined' });

    await user.click(within(joinedHeader).getByRole('button'));
    expect(joinedHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(visibleNames()[0]).toBe('Sanjay Rao'); // joined 2018

    await user.click(within(joinedHeader).getByRole('button'));
    expect(joinedHeader).toHaveAttribute('aria-sort', 'descending');
    expect(visibleNames()[0]).toBe('Arjun Mehta'); // joined Nov 2026
  });

  it('clears the selection when the filters change', async () => {
    const { user } = renderSuccess();
    const table = screen.getByRole('table', { name: 'All employees' });

    await user.click(within(table).getByRole('checkbox', { name: 'Select Asha Kulkarni' }));
    expect(screen.getByText('1 employee selected')).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'a');
    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
  });

  it('"select all" selects only the visible rows', async () => {
    const { user } = renderSuccess();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Department' }), 'ENGINEERING');
    await user.click(screen.getByRole('checkbox', { name: 'Select all employees' }));

    expect(screen.getByText('3 employees selected')).toBeInTheDocument();
  });
});
