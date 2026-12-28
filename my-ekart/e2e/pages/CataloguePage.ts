import { expect, type Locator, type Page } from '@playwright/test';
import { SiteHeader } from './SiteHeader';

export class CataloguePage {
  readonly header: SiteHeader;
  readonly status: Locator;
  readonly productLinks: Locator;
  readonly filters: Locator;

  constructor(private readonly page: Page) {
    this.header = new SiteHeader(page);
    this.status = page.getByRole('main').getByRole('status');
    this.productLinks = page.getByRole('main').getByRole('listitem').getByRole('link');
    this.filters = page.getByRole('form', { name: 'Filter products' });
  }

  async goto(query = '') {
    await this.page.goto(`/products${query}`);
  }

  async expectResultCount(text: string | RegExp) {
    await expect(this.status).toHaveText(text);
  }

  async productNames(): Promise<string[]> {
    return this.productLinks.allTextContents();
  }

  async filter({
    category,
    maxPrice,
    sort,
  }: {
    category?: string;
    maxPrice?: number;
    sort?: string;
  }) {
    if (category) await this.filters.getByLabel('Category').selectOption({ label: category });
    if (maxPrice !== undefined)
      await this.filters.getByLabel('Maximum price').fill(String(maxPrice));
    if (sort) await this.filters.getByLabel('Sort by').selectOption({ label: sort });
    await this.filters.getByRole('button', { name: 'Apply filters' }).click();
  }
}
