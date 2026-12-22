import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmployeeRow, type EmployeeRowProps } from '@/features/employees/components/EmployeeRow';
import { buildEmployee } from '@/test/factories';

// A <tr> is only valid inside a table, so render it in one.
function renderRow(props: Partial<EmployeeRowProps> = {}) {
  const defaults: EmployeeRowProps = {
    employee: buildEmployee({ id: 'e-1042', firstName: 'Asha', lastName: 'Kulkarni' }),
    isSelected: false,
    onToggleSelect: vi.fn(),
  };
  const merged = { ...defaults, ...props };
  render(
    <table>
      <tbody>
        <EmployeeRow {...merged} />
      </tbody>
    </table>,
  );
  return merged;
}

describe('EmployeeRow', () => {
  it('shows the employee details', () => {
    renderRow();
    expect(screen.getByText('Asha Kulkarni')).toBeInTheDocument();
    expect(screen.getByText('EMP-9999')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('labels the checkbox with the employee name for screen readers', () => {
    renderRow();
    expect(screen.getByRole('checkbox', { name: 'Select Asha Kulkarni' })).not.toBeChecked();
  });

  it('reflects the isSelected prop', () => {
    renderRow({ isSelected: true });
    expect(screen.getByRole('checkbox', { name: 'Select Asha Kulkarni' })).toBeChecked();
  });

  it('reports the employee id to the parent when toggled', async () => {
    const user = userEvent.setup();
    const { onToggleSelect } = renderRow();

    await user.click(screen.getByRole('checkbox', { name: 'Select Asha Kulkarni' }));

    expect(onToggleSelect).toHaveBeenCalledTimes(1);
    expect(onToggleSelect).toHaveBeenCalledWith('e-1042');
  });
});
