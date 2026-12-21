import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmployeeEditor } from '@/features/employees/components/EmployeeEditor';
import { buildEmployee } from '@/test/factories';

function renderAdd() {
  const onSave = vi.fn();
  const onCancel = vi.fn();
  render(
    <EmployeeEditor
      mode={{ kind: 'add' }}
      today="2026-12-21"
      onSave={onSave}
      onCancel={onCancel}
    />,
  );
  return { onSave, onCancel, user: userEvent.setup() };
}

describe('EmployeeEditor', () => {
  it('shows no errors until the user tries to save', () => {
    renderAdd();
    expect(screen.queryByText('First name is required.')).not.toBeInTheDocument();
  });

  it('shows errors, marks fields invalid and focuses the first one on an invalid save', async () => {
    const { user, onSave } = renderAdd();

    await user.click(screen.getByRole('button', { name: 'Add employee' }));

    expect(onSave).not.toHaveBeenCalled();
    const firstName = screen.getByRole('textbox', { name: 'First name' });
    expect(firstName).toHaveAttribute('aria-invalid', 'true');
    expect(firstName).toHaveAccessibleDescription('First name is required.');
    expect(firstName).toHaveFocus();
  });

  it('clears an error as soon as the field becomes valid', async () => {
    const { user } = renderAdd();
    await user.click(screen.getByRole('button', { name: 'Add employee' }));

    await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Kavya');

    expect(screen.queryByText('First name is required.')).not.toBeInTheDocument();
    expect(screen.getByText('Last name is required.')).toBeInTheDocument();
  });

  it('saves a trimmed draft', async () => {
    const { user, onSave } = renderAdd();
    await user.type(screen.getByRole('textbox', { name: 'First name' }), ' Kavya ');
    await user.type(screen.getByRole('textbox', { name: 'Last name' }), 'Iyer');
    await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'Kavya.Iyer@peopledesk.dev');
    await user.type(screen.getByRole('textbox', { name: 'Designation' }), 'Data Analyst');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Department' }), 'FINANCE');

    await user.click(screen.getByRole('button', { name: 'Add employee' }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: 'Kavya',
        email: 'kavya.iyer@peopledesk.dev',
        department: 'FINANCE',
        dateOfJoining: '2026-12-21',
        status: 'ACTIVE',
      }),
    );
  });

  it('pre-fills the form when editing', () => {
    const employee = buildEmployee({
      firstName: 'Asha',
      lastName: 'Kulkarni',
      designation: 'Lead',
    });
    render(
      <EmployeeEditor
        mode={{ kind: 'edit', employee }}
        today="2026-12-21"
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByRole('form', { name: 'Edit Asha Kulkarni' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Designation' })).toHaveValue('Lead');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  });

  it('cancels with the Cancel button or the Escape key', async () => {
    const { user, onCancel } = renderAdd();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.type(screen.getByRole('textbox', { name: 'First name' }), '{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});
