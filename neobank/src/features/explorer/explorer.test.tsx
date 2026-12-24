import { screen, waitFor, within } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

// jsdom does no layout, so every element measures 0 × 0 and the virtualizer
// would show no rows. Give elements a size, as a browser would (TanStack
// Virtual reads clientHeight for the viewport and offsetHeight per row).
const sizes = {
  clientHeight: 600,
  clientWidth: 1000,
  offsetHeight: 44,
  offsetWidth: 1000,
} as const;
beforeAll(() => {
  for (const [key, value] of Object.entries(sizes)) {
    Object.defineProperty(HTMLElement.prototype, key, { configurable: true, get: () => value });
  }
});
afterAll(() => {
  for (const key of Object.keys(sizes)) {
    Reflect.deleteProperty(HTMLElement.prototype, key);
  }
});

describe('transaction explorer', () => {
  it('renders a window of rows but tells assistive technology about all 10,000', async () => {
    renderApp('/accounts/acc-1002/explorer');
    expect(await screen.findByText('10,000 matching transactions')).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Transactions matching the filters' });
    expect(table).toHaveAttribute('aria-rowcount', '10001');
    const rendered = within(table).getAllByRole('row');
    expect(rendered.length).toBeGreaterThan(10);
    expect(rendered.length).toBeLessThan(60);
    expect(rendered[1]).toHaveAttribute('aria-rowindex', '2');
    expect(
      screen.getByRole('region', { name: 'Transactions matching the filters' }),
    ).toHaveAttribute('tabindex', '0');
  });

  it('filters as you type and keeps the totals exact', async () => {
    const { user } = renderApp('/accounts/acc-1002/explorer');
    await screen.findByText('10,000 matching transactions');
    await user.type(screen.getByRole('searchbox', { name: 'Search descriptions' }), 'zzzz-none');
    expect(await screen.findByText('No transactions match these filters.')).toBeInTheDocument();
    expect(screen.getByText('0 matching transactions')).toBeInTheDocument();
  });

  it('sorts by amount', async () => {
    const { user } = renderApp('/accounts/acc-1002/explorer');
    await screen.findByText('10,000 matching transactions');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Sort' }), 'largest');
    await waitFor(() => {
      expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'false');
    });
    const cells = within(screen.getByRole('table'))
      .getAllByRole('row')
      .slice(1, 4)
      .map((row) => row.lastElementChild?.textContent ?? '');
    expect(cells.every((text) => text.length > 0)).toBe(true);
  });
});
