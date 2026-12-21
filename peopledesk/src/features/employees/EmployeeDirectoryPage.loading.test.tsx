import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EMPLOYEES } from '@/features/employees/data/employees.mock';
import { EmployeeDirectoryPage } from '@/features/employees/EmployeeDirectoryPage';
import { mockFetch } from '@/test/mockFetch';

describe('EmployeeDirectoryPage – loading from the API', () => {
  it('shows the skeleton, then the employees', async () => {
    mockFetch({ body: EMPLOYEES });
    render(<EmployeeDirectoryPage />);

    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Loading employees…');
    const table = await screen.findByRole('table', { name: 'All employees' });
    expect(within(table).getAllByRole('row')).toHaveLength(EMPLOYEES.length + 1);
  });

  it('shows an error and recovers when the user retries', async () => {
    const user = userEvent.setup();
    mockFetch({ status: 503 }, { body: EMPLOYEES });
    render(<EmployeeDirectoryPage />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('The server had a problem (HTTP 503). Please try again.');

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('table', { name: 'All employees' })).toBeInTheDocument();
  });

  it('rejects malformed data instead of rendering it', async () => {
    mockFetch({ body: { unexpected: 'shape' } });
    render(<EmployeeDirectoryPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The server sent data in an unexpected format.',
    );
  });

  it('remembers the chosen sort order for the next visit', async () => {
    const user = userEvent.setup();
    mockFetch({ body: EMPLOYEES });
    const { unmount } = render(<EmployeeDirectoryPage />);
    const table = await screen.findByRole('table', { name: 'All employees' });
    await user.click(within(table).getByRole('button', { name: 'Joined' }));
    unmount();

    render(<EmployeeDirectoryPage />);
    const header = within(await screen.findByRole('table', { name: 'All employees' })).getByRole(
      'columnheader',
      { name: 'Joined' },
    );
    expect(header).toHaveAttribute('aria-sort', 'ascending');
  });
});
