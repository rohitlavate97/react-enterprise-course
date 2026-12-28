import { expect, type Locator, type Page } from '@playwright/test';

/** The header is on every page; page objects share it. */
export class SiteHeader {
  readonly cartLink: Locator;
  readonly search: Locator;

  constructor(private readonly page: Page) {
    this.cartLink = page
      .getByRole('navigation', { name: 'Account' })
      .getByRole('link', { name: /^Cart \d+ items?$/ });
    this.search = page.getByRole('search').getByRole('searchbox', { name: 'Search products' });
  }

  async searchFor(text: string) {
    await this.search.fill(text);
    await this.search.press('Enter');
  }

  async expectCartCount(count: number) {
    await expect(this.cartLink).toHaveAccessibleName(
      `Cart ${String(count)} ${count === 1 ? 'item' : 'items'}`,
    );
  }

  async expectSignedInAs(firstName: string) {
    await expect(this.page.getByRole('link', { name: `Hi, ${firstName}` })).toBeVisible();
  }
}
