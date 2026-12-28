// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { placeOrder } from '../server/actions';
import { CheckoutForm } from './CheckoutForm';

vi.mock('../server/actions', () => ({ placeOrder: vi.fn() }));

const KEY = '7d3c1e2f-5a4b-4c6d-8e9f-0a1b2c3d4e5f';

describe('CheckoutForm', () => {
  it('sends the idempotency key with the address, and prefills the name', async () => {
    vi.mocked(placeOrder).mockResolvedValue({ status: 'idle' });
    render(<CheckoutForm idempotencyKey={KEY} defaultName="Asha Kulkarni" />);
    expect(screen.getByLabelText('Full name')).toHaveValue('Asha Kulkarni');
    await userEvent.type(screen.getByLabelText('City'), 'Kolhapur');
    await userEvent.click(screen.getByRole('button', { name: 'Continue to payment' }));
    const sent = vi.mocked(placeOrder).mock.calls[0]?.[1];
    expect(sent?.get('idempotencyKey')).toBe(KEY);
    expect(sent?.get('city')).toBe('Kolhapur');
  });

  it('links field errors to their inputs and keeps what was typed', async () => {
    vi.mocked(placeOrder).mockResolvedValue({
      status: 'error',
      message: 'Check the highlighted fields.',
      fieldErrors: { pincode: 'Enter a 6-digit PIN code.' },
      values: { pincode: '4161', city: 'Kolhapur' },
    });
    render(<CheckoutForm idempotencyKey={KEY} defaultName="Asha" />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue to payment' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Check the highlighted fields.');
    const pin = screen.getByLabelText('PIN code');
    expect(pin).toHaveAccessibleDescription('Enter a 6-digit PIN code.');
    expect(pin).toHaveAttribute('aria-invalid', 'true');
    expect(pin).toHaveValue('4161');
    expect(screen.getByLabelText('City')).toHaveValue('Kolhapur');
    expect(screen.getByLabelText('City')).not.toHaveAttribute('aria-invalid');
  });
});
