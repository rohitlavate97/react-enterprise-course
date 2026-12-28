import { DEMO_USER } from '../pages/LoginPage';
import { expect, test } from './fixtures';

/*
 * What a customer on a slow connection gets before the app's JavaScript has
 * arrived: the inline streaming scripts run, the bundles do not, so React
 * never hydrates. Forms must still work as plain HTML posts.
 */
test.beforeEach(async ({ page }) => {
  await page.route(/\/_next\/static\/chunks\/.*\.js/, (route) => route.abort());
});

test('add to cart works before hydration', async ({ productPage }) => {
  await productPage.goto('the-patient-investor');
  await productPage.add(2);
  await productPage.expectAdded(2);
  await productPage.header.expectCartCount(2);
});

test('sign in works before hydration', async ({ page, loginPage }) => {
  await loginPage.goto('/account');
  await loginPage.signIn(DEMO_USER.email, DEMO_USER.password);
  await expect(page).toHaveURL('/account');
});
