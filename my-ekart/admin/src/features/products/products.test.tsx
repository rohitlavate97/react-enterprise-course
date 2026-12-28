import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import seed from '@/mocks/products.json';
import { server } from '@/mocks/node';
import { renderApp } from '@/test/renderApp';

const first = seed[0] ?? { id: '', name: '' };
const editUrl = `/products/${first.id}`;

describe('products', () => {
  it('lists and searches products', async () => {
    const { user } = await renderApp('/products', 'SUPPORT');
    expect(await screen.findByRole('cell', { name: first.name })).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'zzz-none');
    expect(await screen.findByRole('row')).toBeInTheDocument(); // header row only
    expect(screen.queryByRole('cell', { name: first.name })).not.toBeInTheDocument();
  });

  it('is read-only for a role without product:write', async () => {
    await renderApp(editUrl, 'SUPPORT');
    expect(await screen.findByRole('heading', { name: first.name })).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument();
  });

  it('lets an editor change stock but locks the price', async () => {
    const { user } = await renderApp(editUrl, 'CATALOG_EDITOR');
    const price = await screen.findByLabelText('Price (₹)');
    expect(price).toBeDisabled();
    expect(price).toHaveAccessibleDescription('Changing prices needs the price permission.');
    const stock = screen.getByLabelText('Stock');
    await user.clear(stock);
    await user.type(stock, '42');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Saved.');
    expect(screen.getByLabelText('Stock')).toHaveValue(42);
  });

  it('lets a manager change the price, and the change is audited', async () => {
    const { user } = await renderApp(editUrl, 'CATALOG_MANAGER');
    const price = await screen.findByLabelText('Price (₹)');
    await user.clear(price);
    await user.type(price, '2499.00');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await screen.findByText('Saved.');
    await user.click(screen.getByRole('link', { name: 'Audit log' }));
    expect(await screen.findByText(/price \d+\.\d\d → 2499\.00/)).toBeInTheDocument();
  });

  it('shows the server message when the API refuses', async () => {
    server.use(
      http.patch('*/api/v1/admin/products/:id', () =>
        HttpResponse.json(
          {
            title: 'Forbidden',
            status: 403,
            code: 'MISSING_PERMISSION',
            detail: 'Changing a price requires product:price.',
          },
          { status: 403 },
        ),
      ),
    );
    const { user } = await renderApp(editUrl, 'CATALOG_MANAGER');
    await user.click(await screen.findByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Changing a price requires product:price.',
    );
  });
});
