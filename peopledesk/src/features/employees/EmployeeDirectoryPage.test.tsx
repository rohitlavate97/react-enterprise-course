import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { EMPLOYEES } from '@/features/employees/data/employees.mock';
import { EmployeeDirectoryPage } from '@/features/employees/EmployeeDirectoryPage';
import { mockFetch } from '@/test/mockFetch';

/**
 * Integration test: renders the real page with the real child components and
 * data, and drives it like a user. It checks that state in the page and
 * callbacks from the children work together.
 */
describe('EmployeeDirectoryPage – selection', () => {
  beforeEach(() => {
    mockFetch({ body: EMPLOYEES });
  });

  // The page loads asynchronously, so wait for the table to appear.
  function findTable() {
    return screen.findByRole('table', { name: 'All employees' });
  }

  it('starts with nothing selected', async () => {
    render(<EmployeeDirectoryPage />);
    await findTable();
    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
  });

  it('counts individually selected employees', async () => {
    const user = userEvent.setup();
    render(<EmployeeDirectoryPage />);
    const table = await findTable();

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
    const selectAll = within(await findTable()).getByRole('checkbox', {
      name: 'Select all employees',
    });

    await user.click(selectAll);
    expect(screen.getByText('8 employees selected')).toBeInTheDocument();

    await user.click(selectAll);
    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
  });

  it('clears the selection and returns focus to "select all"', async () => {
    const user = userEvent.setup();
    render(<EmployeeDirectoryPage />);
    const table = await findTable();

    await user.click(within(table).getByRole('checkbox', { name: 'Select Priya Nair' }));
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));

    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
    expect(within(table).getByRole('checkbox', { name: 'Select Priya Nair' })).not.toBeChecked();
    expect(within(table).getByRole('checkbox', { name: 'Select all employees' })).toHaveFocus();
  });
});
