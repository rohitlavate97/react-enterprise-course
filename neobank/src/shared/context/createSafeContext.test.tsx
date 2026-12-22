import { render, screen } from '@testing-library/react';
import { expect, expectTypeOf, it, vi } from 'vitest';
import { createSafeContext } from '@/shared/context/createSafeContext';

const [CurrencyContext, useCurrency] = createSafeContext<'INR' | 'USD'>('Currency');

function Show() {
  const currency = useCurrency();
  expectTypeOf(currency).toEqualTypeOf<'INR' | 'USD'>(); // never undefined
  return <p>{currency}</p>;
}

it('provides a typed value and names the missing provider', () => {
  render(
    <CurrencyContext value="USD">
      <Show />
    </CurrencyContext>,
  );
  expect(screen.getByText('USD')).toBeInTheDocument();

  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(() => render(<Show />)).toThrow('useCurrency must be used inside <CurrencyProvider>');
});
