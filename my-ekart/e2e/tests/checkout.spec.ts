import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

/**
 * The purchase journey with the SIMULATED payment provider. Asha has no
 * orders in the seed data, so these tests do not disturb the order-history
 * test, which signs in as Rohit.
 */
async function signInAsAsha(page: Page, next: string) {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel('Email').fill('asha@example.com');
  await page.getByLabel('Password').fill('ekart-demo-2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(next);
}

async function fillAddress(page: Page) {
  await page.getByRole('textbox', { name: 'Address' }).fill('4 MG Road');
  await page.getByLabel('City').fill('Kolhapur');
  await page.getByLabel('PIN code').fill('416001');
  await page.getByLabel('Mobile number').fill('9822012345');
}

test.describe('checkout', () => {
  test('pay for an order @smoke', async ({ page, productPage, cart }) => {
    await signInAsAsha(page, '/products/the-patient-investor');
    await productPage.add(1);
    await productPage.expectAdded(1);
    await cart.goto();
    await page.getByRole('link', { name: 'Proceed to checkout' }).click();
    await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible();
    await expect(page.getByLabel('Full name')).toHaveValue('Asha Kulkarni');

    await fillAddress(page);
    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await expect(page.getByText('Simulated payment provider – no money moves')).toBeVisible();
    await page.getByRole('button', { name: 'Pay ₹499.00' }).click();

    await expect(
      page.getByRole('heading', { name: 'Thank you! Your order is confirmed.' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Cart 0 items' })).toBeVisible();
    await page.getByRole('link', { name: 'See your orders' }).click();
    await expect(page.getByRole('table').getByRole('row').nth(1)).toContainText('Paid');
  });

  test('a declined payment keeps the cart', async ({ page, productPage }) => {
    await signInAsAsha(page, '/products/little-explorers-space');
    await productPage.add(1);
    await productPage.expectAdded(1);
    await page.goto('/checkout');
    await fillAddress(page);
    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await page.getByRole('button', { name: 'Decline payment' }).click();
    await expect(page.getByRole('heading', { name: 'Payment failed' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to your cart' }).click();
    await expect(
      page.getByRole('list', { name: 'Items in your cart' }).getByRole('listitem'),
    ).toHaveCount(1);
  });

  test('checkout needs a signed-in customer', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page).toHaveURL('/login?next=%2Fcheckout');
  });

  test('the payment page is under the strict policy', async ({ page }) => {
    const res = await page.goto('/sim-pay/ps_unknown');
    // A streamed page can only add noindex after the shell has gone out with
    // 200 (Phase 18, finding 7), so check what the visitor sees instead.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('We could not find that page');
    expect(res?.headers()['content-security-policy']).toMatch(
      /script-src 'self' 'nonce-[^']+' 'strict-dynamic'/,
    );
  });
});
