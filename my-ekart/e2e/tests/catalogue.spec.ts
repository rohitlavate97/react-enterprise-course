import { expect, test } from './fixtures';

test.describe('catalogue', () => {
  test('search from the header @smoke', async ({ page, catalogue }) => {
    await page.goto('/');
    await catalogue.header.searchFor('kettle');
    await expect(page).toHaveURL('/products?q=kettle');
    await catalogue.expectResultCount('1 product for “kettle”');
    expect(await catalogue.productNames()).toEqual(['BrewMate Electric Kettle 1.5 L']);
  });

  test('filter and sort with the form; the URL keeps the state', async ({ page, catalogue }) => {
    await catalogue.goto();
    await catalogue.filter({ category: 'Books', sort: 'Price: low to high' });
    await expect(page).toHaveURL(/category=books/);
    await expect(page).toHaveURL(/sort=price-asc/);
    await catalogue.expectResultCount('8 products');
    expect((await catalogue.productNames()).slice(0, 3)).toEqual([
      'Mindful Mornings',
      'Little Explorers: Space',
      'Spoken Sanskrit in 30 Days',
    ]);

    // The same URL, opened fresh (shared, bookmarked), shows the same results.
    await page.goto(page.url());
    await catalogue.expectResultCount('8 products');
    await expect(catalogue.filters.getByLabel('Sort by')).toHaveValue('price-asc');
  });

  test('a price range narrows the results', async ({ catalogue }) => {
    await catalogue.goto('?category=books&maxPrice=300');
    await catalogue.expectResultCount('2 products');
  });

  test('no results offers a way back', async ({ page, catalogue }) => {
    await catalogue.goto('?q=zzzz');
    await catalogue.expectResultCount('No products match these filters.');
    await page.getByRole('link', { name: 'Clear all filters' }).click();
    await catalogue.expectResultCount('48 products');
  });

  test('pagination', async ({ page, catalogue }) => {
    await catalogue.goto();
    const pages = page.getByRole('navigation', { name: 'Pages' });
    await expect(pages.getByRole('link')).toHaveCount(4);
    await pages.getByRole('link', { name: '2' }).click();
    await expect(page).toHaveURL('/products?page=2');
    await expect(pages.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');
    await expect(catalogue.productLinks).toHaveCount(12);
  });
});
