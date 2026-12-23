import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/mocks/node';
import { renderApp } from '@/test/renderApp';

async function openDialog(path = '/') {
  const result = renderApp(path);
  await screen.findByRole('heading', { level: 1 });
  const opener = screen.getAllByRole('button', { name: 'New transfer' })[0];
  if (!opener) throw new Error('no opener');
  await result.user.click(opener);
  const dialog = await screen.findByRole('dialog', { name: 'New transfer' });
  await within(dialog).findByRole('combobox', { name: 'From account' });
  return { ...result, dialog, opener };
}

/** Records the Idempotency-Key of every POST /transfers. */
function recordTransferKeys() {
  const keys: string[] = [];
  server.events.on('request:start', ({ request }) => {
    if (request.method === 'POST' && request.url.endsWith('/transfers')) {
      keys.push(request.headers.get('Idempotency-Key') ?? '');
    }
  });
  return keys;
}

describe('transfer dialog', () => {
  it('opens with focus on the first field and closes on Escape, returning focus', async () => {
    const { user, dialog, opener } = await openDialog();
    await waitFor(() => {
      expect(within(dialog).getByRole('combobox', { name: 'From account' })).toHaveFocus();
    });
    expect(dialog).toHaveAccessibleDescription(/Send money to a saved payee/);
    await user.keyboard('{Escape}');
    expect(opener).toHaveFocus();
  });

  it('shows linked, translated errors and focuses the first invalid field', async () => {
    const { user, dialog } = await openDialog();
    await user.click(within(dialog).getByRole('button', { name: 'Review transfer' }));
    const payee = within(dialog).getByRole('combobox', { name: 'To payee' });
    await waitFor(() => {
      expect(payee).toHaveFocus();
    });
    expect(payee).toBeInvalid();
    expect(payee).toHaveAccessibleDescription('Choose who to pay');
    const amount = within(dialog).getByRole('textbox', { name: 'Amount (INR)' });
    expect(amount).toHaveAccessibleDescription(
      'Enter an amount Up to two decimal places, for example 1500.50',
    );
    // Errors clear as soon as they are fixed (reValidateMode: onChange).
    await user.type(amount, '12.345');
    expect(amount).toHaveAccessibleDescription(/Enter an amount like 1500 or 1500.50/);
    await user.clear(amount);
    await user.type(amount, '1,500');
    expect(amount).toBeValid();
  });

  it('checks the amount against what the chosen account can spend, and currencies', async () => {
    const { user, dialog } = await openDialog();
    await user.selectOptions(
      within(dialog).getByRole('combobox', { name: 'From account' }),
      'acc-1002',
    );
    await user.selectOptions(
      within(dialog).getByRole('combobox', { name: 'To payee' }),
      'ben-2201',
    );
    await user.type(within(dialog).getByRole('textbox', { name: 'Amount (INR)' }), '40000');
    await user.click(within(dialog).getByRole('button', { name: 'Review transfer' }));
    expect(
      await within(dialog).findByText('This is more than Business Current can spend (₹37,500.00)'),
    ).toBeInTheDocument();

    await user.selectOptions(
      within(dialog).getByRole('combobox', { name: 'To payee' }),
      'ben-3301',
    );
    await user.clear(within(dialog).getByRole('textbox', { name: 'Amount (INR)' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Amount (INR)' }), '10');
    await user.click(within(dialog).getByRole('button', { name: 'Review transfer' }));
    expect(
      await within(dialog).findByText('Maya Chen receives USD. Choose an account in USD.'),
    ).toBeInTheDocument();
  });

  it('reviews, sends with an Idempotency-Key, and refreshes balances and transactions', async () => {
    const keys = recordTransferKeys();
    const { user, dialog } = await openDialog('/accounts/acc-1001');
    await user.selectOptions(
      within(dialog).getByRole('combobox', { name: 'To payee' }),
      'ben-2201',
    );
    await user.type(within(dialog).getByRole('textbox', { name: 'Amount (INR)' }), '2,500.50');
    await user.type(
      within(dialog).getByRole('textbox', { name: 'Reference (optional)' }),
      'Dinner',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Review transfer' }));

    const review = await within(dialog).findByRole('heading', { name: 'Check the details' });
    await waitFor(() => {
      expect(review).toHaveFocus();
    });
    await user.click(within(dialog).getByRole('button', { name: 'Send ₹2,500.50' }));
    expect(await within(dialog).findByRole('status')).toHaveTextContent(
      '₹2,500.50 to Sneha Patil is pending.',
    );
    expect(keys).toHaveLength(1);
    expect(keys[0]).toMatch(/^[0-9a-f-]{36}$/);

    await user.click(within(dialog).getAllByRole('button', { name: 'Close' }).at(-1) ?? dialog);
    expect(await screen.findByText('₹1,81,750.25')).toBeInTheDocument();
    expect(await screen.findByText('Transfer to Sneha Patil – Dinner')).toBeInTheDocument();
  });

  it('retries a failed send with the SAME key, so the bank can deduplicate it', async () => {
    const keys = recordTransferKeys();
    server.use(http.post('/api/v1/transfers', () => HttpResponse.error(), { once: true }));
    const { user, dialog } = await openDialog();
    await user.selectOptions(
      within(dialog).getByRole('combobox', { name: 'To payee' }),
      'ben-2203',
    );
    await user.type(within(dialog).getByRole('textbox', { name: 'Amount (INR)' }), '500');
    await user.click(within(dialog).getByRole('button', { name: 'Review transfer' }));
    const send = await within(dialog).findByRole('button', { name: 'Send ₹500.00' });
    await user.click(send);
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'It is safe to try again: you will not pay twice.',
    );
    expect(send).toHaveFocus(); // still focusable: the user can retry from the keyboard
    await user.click(send);
    expect(
      await within(dialog).findByRole('heading', { name: 'Transfer submitted' }),
    ).toBeVisible();
    expect(keys).toHaveLength(2);
    expect(keys[1]).toBe(keys[0]);
  });

  it('translates business errors from the server by their code', async () => {
    server.use(
      http.post('/api/v1/transfers', () =>
        HttpResponse.json(
          { title: 'Unprocessable', status: 422, detail: 'Not enough', code: 'INSUFFICIENT_FUNDS' },
          { status: 422, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    );
    const { user, dialog } = await openDialog();
    await user.selectOptions(
      within(dialog).getByRole('combobox', { name: 'To payee' }),
      'ben-2203',
    );
    await user.type(within(dialog).getByRole('textbox', { name: 'Amount (INR)' }), '500');
    await user.click(within(dialog).getByRole('button', { name: 'Review transfer' }));
    await user.click(await within(dialog).findByRole('button', { name: 'Send ₹500.00' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'The bank declined the transfer: not enough money available.',
    );
  });
});
