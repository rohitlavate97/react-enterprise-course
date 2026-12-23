import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

describe('overview', () => {
  it('shows a net position per currency, never mixing rupees and dollars', async () => {
    renderApp();
    const net = await screen.findByRole('region', { name: 'Net position' });
    expect(within(net).getByText('₹1,48,331.35')).toBeInTheDocument();
    expect(within(net).getByText('$1,520.10')).toBeInTheDocument();
    expect(screen.getByText('4 accounts')).toBeInTheDocument();
  });

  it('shows the chart’s figures as an exact table, and spending by category', async () => {
    renderApp();
    const table = await screen.findByRole('table', { name: 'Money in and out' });
    const december = within(table).getByRole('rowheader', { name: 'December 2026' });
    expect(december.closest('tr')).toHaveTextContent('December 2026₹95,799.00₹44,186.50');
    const categories = screen.getByRole('list', { name: 'Spending by category' });
    expect(within(categories).getAllByRole('listitem')[0]).toHaveTextContent(
      'Rent₹2,52,000.0064.28% of spending',
    );
  });

  it('navigates to an account, moving focus to its heading and setting the title', async () => {
    const { user } = renderApp();
    await user.click(await screen.findByRole('link', { name: 'Platinum Card' }));
    const heading = await screen.findByRole('heading', { level: 1, name: 'Platinum Card' });
    await waitFor(() => {
      expect(heading).toHaveFocus();
    });
    expect(document.title).toBe('Platinum Card · NeoBank');
    expect(screen.getByText(/Credit limit ₹2,00,000.00 · Payment due 5 Jan 2027/)).toBeVisible();
  });

  it('re-renders words and formats when the language changes', async () => {
    const { user } = renderApp();
    await screen.findByRole('region', { name: 'Net position' });
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Language and region' }),
      'en-US',
    );
    expect(await screen.findByText('₹148,331.35')).toBeInTheDocument();
    expect(screen.getByText(/Checking account/i)).toBeInTheDocument();
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Language and region' }),
      'hi-IN',
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'सारांश' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('hi-IN');
  });

  it('shows a page-not-found screen for unknown addresses and accounts', async () => {
    renderApp('/nowhere');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
