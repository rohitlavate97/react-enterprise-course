import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

const bodyRows = () => {
  const table = screen.getByRole('table', { name: 'Transactions for Everyday Savings' });
  const [, body] = within(table).getAllByRole('rowgroup');
  return within(body ?? table).getAllByRole('row');
};
const firstRow = () => bodyRows()[0];

async function openAccount(path = '/accounts/acc-1001') {
  const result = renderApp(path);
  await screen.findByText('Showing 1–20 of 60');
  return result;
}

describe('transactions table (TanStack Table v9, server-driven)', () => {
  it('shows the first page, newest first, with signed amounts and statuses', async () => {
    await openAccount();
    expect(bodyRows()).toHaveLength(20);
    expect(firstRow()).toHaveTextContent('21 Dec 2026');
    expect(firstRow()).toHaveTextContent('+₹95,000.00');
    expect(within(firstRow() ?? document.body).getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('Failed: Beneficiary bank unavailable')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Date/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
  });

  it('sorts on the server and records the sort in the URL', async () => {
    const { user, router } = await openAccount();
    await user.click(screen.getByRole('button', { name: /Amount/ }));
    await waitFor(() => {
      expect(firstRow()).toHaveTextContent('+₹95,000.00');
    });
    expect(router.state.location.search).toBe('?sort=amount%2Cdesc');
    expect(screen.getByRole('columnheader', { name: /Amount/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    await user.click(screen.getByRole('button', { name: /Amount/ }));
    await waitFor(() => {
      expect(firstRow()).toHaveTextContent('-₹28,000.00'); // the largest debit
    });
  });

  it('restores filters from a shared link and can clear them', async () => {
    const { user } = renderApp('/accounts/acc-1001?status=failed&q=zzz');
    expect(await screen.findByText('No transactions match these filters.')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search descriptions' })).toHaveValue('zzz');
    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue('failed');
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByText('Showing 1–20 of 60')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search descriptions' })).toHaveValue('');
  });

  it('searches after the user pauses typing, and announces the count', async () => {
    const { user, router } = await openAccount();
    await user.type(screen.getByRole('searchbox', { name: 'Search descriptions' }), 'rent');
    expect(router.state.location.search).toBe(''); // not on every key press
    expect(await screen.findByText('Showing 1–9 of 9')).toHaveAttribute('role', 'status');
    expect(router.state.location.search).toBe('?q=rent');
  });

  it('pages with focus kept on the button at the last page', async () => {
    const { user } = await openAccount();
    const next = screen.getByRole('button', { name: 'Next page' });
    await user.click(next);
    expect(await screen.findByText('Showing 21–40 of 60')).toBeInTheDocument();
    await user.click(next);
    expect(await screen.findByText('Showing 41–60 of 60')).toBeInTheDocument();
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveFocus();
    await user.click(next); // no-op, no error
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '50');
    expect(await screen.findByText('Showing 1–50 of 60')).toBeInTheDocument();
  });

  it('hides optional columns and remembers the choice', async () => {
    const { user } = await openAccount();
    expect(screen.queryByRole('checkbox', { name: 'Category' })).not.toBeInTheDocument(); // closed
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    await user.click(screen.getByRole('checkbox', { name: 'Category' }));
    expect(screen.queryByRole('columnheader', { name: 'Category' })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('neobank:transaction-columns') ?? '{}')).toEqual({
      category: false,
    });
  });
});
