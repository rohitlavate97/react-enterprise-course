import { expect, test } from './fixtures';

test.describe('cart', () => {
  test('add to cart, change the quantity, remove @smoke', async ({ page, productPage, cart }) => {
    await productPage.goto('the-patient-investor'); // ₹499
    await expect(productPage.heading).toHaveText('The Patient Investor');
    await productPage.header.expectCartCount(0);

    await productPage.add(2);
    await productPage.expectAdded(2);
    await productPage.header.expectCartCount(2); // refreshed in the same response

    await cart.goto();
    await expect(cart.lines).toHaveCount(1);
    await cart.expectTotal('₹998');

    await cart.setQuantity('The Patient Investor', 3);
    await cart.expectTotal('₹1,497');

    await cart.remove('The Patient Investor');
    await expect(cart.empty).toBeVisible();
    await expect(page.getByRole('link', { name: 'Cart 0 items' })).toBeVisible();
  });

  test('delivery is charged under ₹499 and the cart says how much more is free', async ({
    productPage,
    cart,
  }) => {
    await productPage.goto('little-explorers-space'); // ₹299
    await productPage.add(1);
    await productPage.expectAdded(1);
    await cart.goto();
    await expect(cart.summary).toContainText('₹49');
    await cart.expectTotal('₹348');
    await expect(cart.summary).toContainText('Add ₹200 more for free delivery.');
  });

  test('the server enforces the stock even when the page allowed it', async ({ productPage }) => {
    await productPage.goto('clean-react'); // 1 in stock
    await expect(productPage.page.getByText('Only 1 left in stock.')).toBeVisible();
    await expect(productPage.quantity.getByRole('option')).toHaveCount(1);
    await productPage.add(1);
    await productPage.expectAdded(1);
    await productPage.add(1); // the page still offers 1, but one is already in the cart
    await expect(productPage.buyBoxStatus).toHaveText('Only 1 can be ordered.');
  });

  test('out-of-stock products cannot be added', async ({ productPage }) => {
    await productPage.goto('mindful-mornings');
    await expect(productPage.page.getByText('Currently out of stock.')).toBeVisible();
    await expect(productPage.addToCart).toHaveCount(0);
  });
});
