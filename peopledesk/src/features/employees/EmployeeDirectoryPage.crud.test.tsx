import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { EMPLOYEES } from '@/features/employees/data/employees.mock';
import { EmployeeDirectoryPage } from '@/features/employees/EmployeeDirectoryPage';
import { mockFetch } from '@/test/mockFetch';
import { completeOnboardingSteps } from '@/test/onboarding';

/** Integration tests: the real page, its state, and every child it owns. */
describe('EmployeeDirectoryPage – add, edit, delete', () => {
  beforeEach(() => {
    mockFetch({ body: EMPLOYEES });
  });

  async function setup() {
    const user = userEvent.setup();
    render(<EmployeeDirectoryPage />);
    await screen.findByRole('table', { name: 'All employees' });
    const table = () => screen.getByRole('table', { name: 'All employees' });
    const stat = (label: string) =>
      screen.getByText(label, { selector: 'dt' }).nextElementSibling?.textContent;
    return { user, table, stat };
  }

  it('adds an employee and updates every derived view', async () => {
    const { user, table, stat } = await setup();
    expect(stat('Headcount')).toBe('7');

    await user.click(screen.getByRole('button', { name: 'Add employee' }));
    const form = screen.getByRole('form', { name: 'Add employee' });
    await user.type(within(form).getByRole('textbox', { name: 'First name' }), 'Kavya');
    await user.type(within(form).getByRole('textbox', { name: 'Last name' }), 'Iyer');
    await user.type(
      within(form).getByRole('textbox', { name: 'E-mail' }),
      'kavya.iyer@peopledesk.dev',
    );
    await user.type(within(form).getByRole('textbox', { name: 'Designation' }), 'Data Analyst');
    await user.click(within(form).getByRole('button', { name: 'Add employee' }));

    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Added Kavya Iyer (EMP-1102).');
    expect(within(table()).getByText('Kavya Iyer')).toBeInTheDocument();
    expect(stat('Headcount')).toBe('8');
    expect(stat('New joiners')).toBe('3'); // joined "today" (2026-12-21)
  });

  it('edits an employee in place', async () => {
    const { user, table } = await setup();

    await user.click(within(table()).getByRole('button', { name: 'Edit Asha Kulkarni' }));
    const designation = screen.getByRole('textbox', { name: 'Designation' });
    await user.clear(designation);
    await user.type(designation, 'Staff Engineer');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(screen.getByRole('status')).toHaveTextContent('Saved changes to Asha Kulkarni.');
    expect(within(table()).getByText('Staff Engineer')).toBeInTheDocument();
  });

  it('switching the edited employee starts a fresh draft', async () => {
    const { user, table } = await setup();

    await user.click(within(table()).getByRole('button', { name: 'Edit Asha Kulkarni' }));
    await user.type(screen.getByRole('textbox', { name: 'Designation' }), ' (draft)');
    await user.click(within(table()).getByRole('button', { name: 'Edit Rahul Deshpande' }));

    expect(screen.getByRole('textbox', { name: 'Designation' })).toHaveValue('Payroll Specialist');
  });

  it('marks selected employees as exited', async () => {
    const { user, table, stat } = await setup();

    await user.click(within(table()).getByRole('checkbox', { name: 'Select Asha Kulkarni' }));
    await user.click(within(table()).getByRole('checkbox', { name: 'Select Meera Joshi' }));
    await user.click(screen.getByRole('button', { name: 'Mark as exited' }));

    expect(screen.getByRole('status')).toHaveTextContent('Marked 2 employees as exited.');
    expect(stat('Active')).toBe('4');
    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
  });

  it('deletes selected employees after confirmation', async () => {
    const { user, table } = await setup();

    await user.click(within(table()).getByRole('checkbox', { name: 'Select Sanjay Rao' }));
    await user.click(screen.getByRole('button', { name: 'Delete…' }));
    await user.click(screen.getByRole('button', { name: 'Delete 1 employee' }));

    expect(screen.getByRole('status')).toHaveTextContent('Deleted 1 employee.');
    expect(within(table()).queryByText('Sanjay Rao')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'All employees (7)' })).toBeInTheDocument();
  });

  it('closes the editor when the employee being edited is deleted', async () => {
    const { user, table } = await setup();

    await user.click(within(table()).getByRole('button', { name: 'Edit Sanjay Rao' }));
    expect(screen.getByRole('form', { name: 'Edit Sanjay Rao' })).toBeInTheDocument();

    await user.click(within(table()).getByRole('checkbox', { name: 'Select Sanjay Rao' }));
    await user.click(screen.getByRole('button', { name: 'Delete…' }));
    await user.click(screen.getByRole('button', { name: 'Delete 1 employee' }));

    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });
});

describe('EmployeeDirectoryPage – Phase 07 forms', () => {
  beforeEach(() => {
    mockFetch({ body: EMPLOYEES });
  });

  it('rejects an e-mail that another employee already uses', async () => {
    const user = userEvent.setup();
    render(<EmployeeDirectoryPage />);
    await user.click(await screen.findByRole('button', { name: 'Add employee' }));
    const form = screen.getByRole('form', { name: 'Add employee' });
    const taken = EMPLOYEES[0]?.email.toUpperCase() ?? '';

    await user.type(within(form).getByRole('textbox', { name: 'First name' }), 'Kavya');
    await user.type(within(form).getByRole('textbox', { name: 'Last name' }), 'Iyer');
    await user.type(within(form).getByRole('textbox', { name: 'E-mail' }), taken);
    await user.type(within(form).getByRole('textbox', { name: 'Designation' }), 'Analyst');
    await user.click(within(form).getByRole('button', { name: 'Add employee' }));

    expect(
      await within(form).findByText('Another employee already uses this e-mail address.'),
    ).toBeInTheDocument();
  });

  it('onboards a new hire through the wizard', async () => {
    const user = userEvent.setup();
    render(<EmployeeDirectoryPage />);
    await user.click(await screen.findByRole('button', { name: 'Onboard new hire' }));
    const form = await completeOnboardingSteps(user);
    await user.click(within(form).getByRole('button', { name: 'Complete onboarding' }));

    const table = await screen.findByRole('table', { name: 'All employees' });
    expect(within(table).getByText('Kavya Iyer')).toBeInTheDocument();
    expect(screen.queryByRole('form', { name: 'Onboard new hire' })).not.toBeInTheDocument();
  });
});
