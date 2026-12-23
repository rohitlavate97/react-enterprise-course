import { ThemeProvider } from '@mui/material';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { theme } from './theme';

function renderApp() {
  render(
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>,
  );
  return userEvent.setup();
}

describe('MUI lab', () => {
  it('renders the cards with exact, locale-formatted balances', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: 'Everyday Savings' })).toBeInTheDocument();
    expect(screen.getByText('₹1,84,250.75')).toBeInTheDocument();
    expect(screen.getByText('-₹12,500.00')).toBeInTheDocument();
  });

  it('sorts the table with an aria-sort header', async () => {
    const user = renderApp();
    const header = screen.getByRole('columnheader', { name: /Date/ });
    expect(header).toHaveAttribute('aria-sort', 'descending');
    await user.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows[1]).toHaveTextContent('2026-12-12');
  });

  it('opens a labelled, described dialog with a validated field', async () => {
    const user = renderApp();
    await user.click(screen.getByRole('button', { name: 'New transfer' }));
    const dialog = screen.getByRole('dialog', { name: 'New transfer' });
    expect(dialog).toHaveAccessibleDescription('Send money to a saved payee.');
    await user.type(within(dialog).getByRole('textbox', { name: 'Amount (INR)' }), '12.345');
    await user.click(within(dialog).getByRole('button', { name: 'Review transfer' }));
    expect(within(dialog).getByRole('textbox', { name: 'Amount (INR)' })).toBeInvalid();
    expect(within(dialog).getByText('Enter an amount like 1500 or 1500.50')).toBeInTheDocument();
  });
});
