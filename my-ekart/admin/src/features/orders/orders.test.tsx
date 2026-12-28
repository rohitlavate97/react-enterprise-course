import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

describe('orders', () => {
  it('refunds an order after confirmation and records it', async () => {
    const { user } = await renderApp('/orders', 'ADMIN');
    const [refund] = await screen.findAllByRole('button', { name: /^Refund order/ });
    if (!refund) throw new Error('no refundable order');
    const number = (refund.getAttribute('aria-label') ?? '').replace('Refund order ', '');
    await user.click(refund);
    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveTextContent(`for order ${number}?`);
    await user.click(within(dialog).getByRole('button', { name: 'Refund' }));
    expect(await screen.findByRole('status')).toHaveTextContent(`Order ${number} refunded.`);
    const row = screen.getByRole('cell', { name: number }).closest('tr');
    expect(row).toHaveTextContent('refunded');
    await user.click(screen.getByRole('link', { name: 'Audit log' }));
    expect(await screen.findByText(new RegExp(`order.refunded · ${number}`))).toBeInTheDocument();
  });

  it('can be cancelled', async () => {
    const { user } = await renderApp('/orders', 'SUPPORT');
    const [refund] = await screen.findAllByRole('button', { name: /^Refund order/ });
    if (!refund) throw new Error('no refundable order');
    await user.click(refund);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('shows no refund buttons to a role without order:refund', async () => {
    await renderApp('/orders', 'CATALOG_MANAGER');
    await screen.findAllByRole('cell', { name: /^EK-/ });
    expect(screen.queryByRole('button', { name: /^Refund/ })).not.toBeInTheDocument();
  });
});
