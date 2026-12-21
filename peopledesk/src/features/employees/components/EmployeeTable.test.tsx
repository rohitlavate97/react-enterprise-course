import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmployeeTable } from '@/features/employees/components/EmployeeTable';
import { buildEmployee } from '@/test/factories';

const employees = [
  buildEmployee({ id: 'a', firstName: 'Asha', lastName: 'Kulkarni' }),
  buildEmployee({ id: 'b', firstName: 'Rahul', lastName: 'Deshpande' }),
];

function renderTable(selectedIds: ReadonlySet<string>) {
  const onToggleSelect = vi.fn();
  const onToggleSelectAll = vi.fn();
  render(
    <EmployeeTable
      employees={employees}
      caption="Team"
      selectedIds={selectedIds}
      onToggleSelect={onToggleSelect}
      onToggleSelectAll={onToggleSelectAll}
    />,
  );
  return { onToggleSelect, onToggleSelectAll };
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
});
