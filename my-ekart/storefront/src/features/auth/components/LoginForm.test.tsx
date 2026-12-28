// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { login } from '@/features/auth/server/actions';

// The real action needs cookies and the backend; here only the form is under test.
vi.mock('@/features/auth/server/actions', () => ({ login: vi.fn() }));

describe('LoginForm', () => {
  it('links field errors to their inputs and keeps the email', async () => {
    vi.mocked(login).mockResolvedValue({
      email: 'rohit@',
      fieldErrors: { email: 'Enter a valid email address.' },
    });
    render(<LoginForm next="/cart" />);
    await userEvent.type(screen.getByLabelText('Email'), 'rohit@');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    const email = await screen.findByLabelText('Email');
    expect(email).toHaveAccessibleDescription('Enter a valid email address.');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveValue('rohit@');
    const sent = vi.mocked(login).mock.calls[0]?.[1];
    expect(sent?.get('next')).toBe('/cart');
  });

  it('announces a failed sign-in as an alert', async () => {
    vi.mocked(login).mockResolvedValue({
      email: 'rohit@example.com',
      error: 'That email and password do not match.',
    });
    render(<LoginForm next="/account" />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('do not match');
  });
});
