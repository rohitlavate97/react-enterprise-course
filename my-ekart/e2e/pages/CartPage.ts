import { expect, type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly lines: Locator;
  readonly summary: Locator;
  readonly empty: Locator;

  constructor(private readonly page: Page) {
    this.lines = page.getByRole('list', { name: 'Items in your cart' }).getByRole('listitem');
    this.summary = page.getByRole('complementary', { name: 'Order summary' });
    this.empty = page.getByText('Your cart is empty.');
  }

  async goto() {
    await this.page.goto('/cart');
  }

  line(productName: string) {
    return this.lines.filter({ hasText: productName });
  }

  async setQuantity(productName: string, quantity: number) {
    const line = this.line(productName);
    await line.getByLabel(`Quantity of ${productName}`).selectOption(String(quantity));
    await line.getByRole('button', { name: 'Update' }).click();
  }

  async remove(productName: string) {
    await this.line(productName)
      .getByRole('button', { name: `Remove ${productName}` })
      .click();
  }

  async expectTotal(total: string) {
    await expect(this.summary.getByRole('definition').last()).toHaveText(total);
  }
}
