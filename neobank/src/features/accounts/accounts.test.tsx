import { screen, within } from '@testing-library/react';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/mocks/node';
import { renderApp } from '@/test/renderApp';

const transactionRows = () => {
  const table = screen.getByRole('table', { name: /Transactions for/ });
  const [, body] = within(table).getAllByRole('rowgroup');
  return within(body ?? table).getAllByRole('row');
};

describe('accounts overview', () => {
  it('shows every account with kind-specific details', async () => {
    renderApp();
    expect(screen.getByRole('status')).toHaveTextContent('Loading accounts…');
    const card = await screen.findByRole('button', { name: /Platinum Card/ });
    expect(card).toHaveTextContent('Credit card · •••• 7712');
    expect(card).toHaveTextContent('-₹23,419.40');
    expect(card).toHaveTextContent('Available ₹1,76,580.60');
    expect(screen.getByRole('button', { name: /Business Current/ })).toHaveTextContent(
      'Overdraft limit ₹50,000.00',
    );
    expect(screen.getByRole('button', { name: /USD Travel Wallet/ })).toHaveTextContent(
      '$1,520.10',
    );
  });

  it('shows the first account’s transactions, with signed amounts and failure reasons', async () => {
    renderApp();
    expect(
      await screen.findByRole('table', { name: 'Transactions for Everyday Savings' }),
    ).toBeInTheDocument();
    expect(transactionRows()).toHaveLength(20);
    expect(screen.getByText('Showing 20 of 60')).toBeInTheDocument();
    expect(screen.getByText('Failed: Beneficiary bank unavailable')).toBeInTheDocument();
    expect(screen.getAllByText('+₹95,000.00').length).toBeGreaterThan(0);
  });

  it('switches account, remembers the choice, and sorts', async () => {
    const { user } = renderApp();
    await user.click(await screen.findByRole('button', { name: /Business Current/ }));
    expect(
      await screen.findByRole('table', { name: 'Transactions for Business Current' }),
    ).toBeInTheDocument();
    expect(localStorage.getItem('neobank:selected-account')).toBe('"acc-1002"');
    expect(screen.getByRole('button', { name: /Business Current/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const header = screen.getByRole('columnheader', { name: /Date/ });
    expect(header).toHaveAttribute('aria-sort', 'descending');
    await user.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'ascending');
  });

  it('shows API errors', async () => {
    server.use(http.get('/api/v1/accounts', () => new Response('Bad gateway', { status: 502 })));
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('The request failed (502).');
  });
});
