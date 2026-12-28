import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CataloguePage } from '../pages/CataloguePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductPage } from '../pages/ProductPage';

export const SIGNED_IN = '.auth/rohit.json';

interface Fixtures {
  catalogue: CataloguePage;
  productPage: ProductPage;
  cart: CartPage;
  loginPage: LoginPage;
  /** Scans the current page with axe for WCAG 2.2 A/AA problems. */
  expectAccessible: () => Promise<void>;
}

/**
 * Every test gets page objects for free, and a fresh browser context: its
 * own cookies, so its own cart. That isolation is what lets tests run in
 * parallel against one server.
 */
export const test = base.extend<Fixtures>({
  catalogue: async ({ page }, use) => {
    await use(new CataloguePage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cart: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  expectAccessible: async ({ page }, use) => {
    await use(async () => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      // A readable failure: rule, impact and the first offending element.
      expect(
        results.violations.map(
          (v) => `${v.id} (${String(v.impact)}): ${v.nodes[0]?.target.join(' ') ?? ''}`,
        ),
      ).toEqual([]);
    });
  },
});

export { expect };
