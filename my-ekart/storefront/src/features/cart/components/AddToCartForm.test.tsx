// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AddToCartForm } from '@/features/cart/components/AddToCartForm';
import type { AddToCartState } from '@/features/cart/server/actions';

describe('AddToCartForm', () => {
  it('sends the product and quantity, then announces the result', async () => {
    const action = vi.fn(
      async (_state: AddToCartState, formData: FormData): Promise<AddToCartState> => {
        await Promise.resolve();
        return { status: 'added', message: `Added ${String(formData.get('quantity'))}.` };
      },
    );
    render(<AddToCartForm productId="p-1" maxQuantity={3} action={action} />);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    await userEvent.selectOptions(screen.getByLabelText('Quantity'), '2');
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Added 2.');
    const formData = action.mock.calls[0]?.[1];
    expect(formData?.get('productId')).toBe('p-1');
  });

  it('shows errors from the server', async () => {
    const action = vi.fn(async (): Promise<AddToCartState> => ({
      status: 'error',
      message: 'Only 1 can be ordered.',
    }));
    render(<AddToCartForm productId="p-1" maxQuantity={1} action={action} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(await screen.findByText('Only 1 can be ordered.')).toHaveClass('text-negative');
  });
});
