import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmployeeTable } from '@/features/employees/components/EmployeeTable';
import { DEFAULT_SORT, type SortState } from '@/features/employees/model/sorting';
import { buildEmployee } from '@/test/factories';

const employees = [
  buildEmployee({ id: 'a', firstName: 'Asha', lastName: 'Kulkarni' }),
  buildEmployee({ id: 'b', firstName: 'Rahul', lastName: 'Deshpande' }),
];

function renderTable(selectedIds: ReadonlySet<string>, sort: SortState = DEFAULT_SORT) {
  const onToggleSelect = vi.fn();
  const onToggleSelectAll = vi.fn();
  const onSort = vi.fn();
  render(
    <EmployeeTable
      employees={employees}
      caption="Team"
      selectedIds={selectedIds}
      onToggleSelect={onToggleSelect}
      onToggleSelectAll={onToggleSelectAll}
      sort={sort}
      onSort={onSort}
    />,
  );
  return { onToggleSelect, onToggleSelectAll, onSort };
}

describe('EmployeeTable', () => {
  it('is named by its caption', () => {
    renderTable(new Set());
    expect(screen.getByRole('table', { name: 'Team' })).toBeInTheDocument();
  });

  it('renders one row per employee plus the header row', () => {
    renderTable(new Set());
    expect(screen.getAllByRole('row')).toHaveLength(employees.length + 1);
  });

  it('shows "select all" as indeterminate when some rows are selected', () => {
    renderTable(new Set(['a']));
    const selectAll = screen.getByRole('checkbox', { name: 'Select all employees' });
    expect(selectAll).not.toBeChecked();
    expect(selectAll).toHaveProperty('indeterminate', true);
  });

  it('shows "select all" as checked when every row is selected', () => {
    renderTable(new Set(['a', 'b']));
    const selectAll = screen.getByRole('checkbox', { name: 'Select all employees' });
    expect(selectAll).toBeChecked();
    expect(selectAll).toHaveProperty('indeterminate', false);
  });

  it('asks the parent to select all when nothing is selected', async () => {
    const user = userEvent.setup();
    const { onToggleSelectAll } = renderTable(new Set());

    await user.click(screen.getByRole('checkbox', { name: 'Select all employees' }));

    expect(onToggleSelectAll).toHaveBeenCalledWith(true);
  });

  it('passes row toggles straight through to the parent', async () => {
    const user = userEvent.setup();
    const { onToggleSelect } = renderTable(new Set());

    await user.click(screen.getByRole('checkbox', { name: 'Select Rahul Deshpande' }));

    expect(onToggleSelect).toHaveBeenCalledWith('b');
  });

  it('marks the sorted column with aria-sort and leaves the others unsorted', () => {
    renderTable(new Set(), { key: 'dateOfJoining', direction: 'desc' });
    expect(screen.getByRole('columnheader', { name: 'Joined' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    expect(screen.getByRole('columnheader', { name: 'Employee' })).toHaveAttribute(
      'aria-sort',
      'none',
    );
  });

  it('asks the parent to sort when a sortable header is activated', async () => {
    const user = userEvent.setup();
    const { onSort } = renderTable(new Set());

    await user.click(screen.getByRole('button', { name: 'Department' }));

    expect(onSort).toHaveBeenCalledWith('department');
  });

  it('renders non-sortable columns as plain headers', () => {
    renderTable(new Set());
    expect(screen.queryByRole('button', { name: 'Designation' })).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Designation' })).toBeInTheDocument();
  });
});
