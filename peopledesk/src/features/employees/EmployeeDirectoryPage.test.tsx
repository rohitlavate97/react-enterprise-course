import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EmployeeDirectoryPage } from '@/features/employees/EmployeeDirectoryPage';

/**
 * Integration test: renders the real page with the real child components and
 * data, and drives it like a user. It checks that state in the page and
 * callbacks from the children work together.
 */
describe('EmployeeDirectoryPage – selection', () => {
  function getTable() {
    return screen.getByRole('table', { name: 'All employees' });
  }

  it('starts with nothing selected', () => {
    render(<EmployeeDirectoryPage />);
    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
  });

  it('counts individually selected employees', async () => {
    const user = userEvent.setup();
    render(<EmployeeDirectoryPage />);
    const table = getTable();

    await user.click(within(table).getByRole('checkbox', { name: 'Select Asha Kulkarni' }));
    expect(screen.getByText('1 employee selected')).toBeInTheDocument();

    await user.click(within(table).getByRole('checkbox', { name: 'Select Rahul Deshpande' }));
    expect(screen.getByText('2 employees selected')).toBeInTheDocument();

    await user.click(within(table).getByRole('checkbox', { name: 'Select Asha Kulkarni' }));
    expect(screen.getByText('1 employee selected')).toBeInTheDocument();
  });

  it('selects and deselects everyone with the header checkbox', async () => {
    const user = userEvent.setup();
    render(<EmployeeDirectoryPage />);
    const selectAll = within(getTable()).getByRole('checkbox', { name: 'Select all employees' });

    await user.click(selectAll);
    expect(screen.getByText('8 employees selected')).toBeInTheDocument();

    await user.click(selectAll);
    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
  });

  it('clears the selection and returns focus to "select all"', async () => {
    const user = userEvent.setup();
    render(<EmployeeDirectoryPage />);
    const table = getTable();

    await user.click(within(table).getByRole('checkbox', { name: 'Select Priya Nair' }));
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));

    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
    expect(within(table).getByRole('checkbox', { name: 'Select Priya Nair' })).not.toBeChecked();
    expect(within(table).getByRole('checkbox', { name: 'Select all employees' })).toHaveFocus();
  });
});
