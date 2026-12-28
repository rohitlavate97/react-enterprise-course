import { expect, type Locator, type Page } from '@playwright/test';
import { SiteHeader } from './SiteHeader';

export class ProductPage {
  readonly header: SiteHeader;
  readonly heading: Locator;
  readonly quantity: Locator;
  readonly addToCart: Locator;
  readonly buyBoxStatus: Locator;

  constructor(readonly page: Page) {
    this.header = new SiteHeader(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.quantity = page.getByLabel('Quantity');
    this.addToCart = page.getByRole('button', { name: 'Add to cart' });
    // The form's status line, not the catalogue's or the route announcer.
    this.buyBoxStatus = page.locator('form').getByRole('status');
  }

  async goto(slug: string) {
    await this.page.goto(`/products/${slug}`);
  }

  async add(quantity = 1) {
    // The buy box streams in; the locator waits for it.
    await this.quantity.selectOption(String(quantity));
    await this.addToCart.click();
  }

  async expectAdded(itemCount: number) {
    await expect(this.buyBoxStatus).toHaveText(
      `Added to cart. ${String(itemCount)} items in your cart.`,
    );
  }
}
