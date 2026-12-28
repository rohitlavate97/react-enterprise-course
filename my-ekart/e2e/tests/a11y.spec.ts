import { expect, SIGNED_IN, test } from './fixtures';

const pages = [
  { name: 'home', path: '/' },
  { name: 'catalogue', path: '/products?category=books' },
  { name: 'category', path: '/c/home-kitchen' },
  { name: 'product', path: '/products/the-patient-investor' },
  { name: 'empty cart', path: '/cart' },
  { name: 'sign in', path: '/login' },
];

for (const { name, path } of pages) {
  test(`${name} page has no WCAG 2.2 A/AA violations`, async ({ page, expectAccessible }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectAccessible();
  });
}

test('cart with items has no violations', async ({ productPage, cart, expectAccessible }) => {
  await productPage.goto('the-patient-investor');
  await productPage.add(1);
  await productPage.expectAdded(1);
  await cart.goto();
  await expect(cart.lines).toHaveCount(1);
  await expectAccessible();
});

test.describe('signed in', () => {
  test.use({ storageState: SIGNED_IN });

  test('account page has no violations', async ({ page, expectAccessible }) => {
    await page.goto('/account');
    await expect(page.getByRole('table')).toBeVisible();
    await expectAccessible();
  });
});

test('the first Tab reaches the skip link, which moves focus to the content', async ({ page }) => {
  await page.goto('/products/the-patient-investor');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('keyboard focus stays on "Add to cart" after adding', async ({ page, productPage }) => {
  await productPage.goto('the-patient-investor');
  await productPage.addToCart.focus();
  await page.keyboard.press('Enter');
  await productPage.expectAdded(1);
  // A disabled-while-pending button used to drop focus to <body>.
  await expect(productPage.addToCart).toBeFocused();
});
