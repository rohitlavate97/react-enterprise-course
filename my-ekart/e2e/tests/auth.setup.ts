import { DEMO_USER, LoginPage } from '../pages/LoginPage';
import { expect, SIGNED_IN, test as setup } from './fixtures';

/**
 * Signs in once through the real UI and saves the cookies. Tests that need a
 * signed-in customer start from this file instead of signing in again, which
 * keeps them fast and keeps sign-in failures in one obvious place.
 */
setup('sign in as the demo customer', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto('/account');
  await login.signIn(DEMO_USER.email, DEMO_USER.password);
  await expect(page).toHaveURL('/account');
  await expect(page.getByRole('heading', { name: 'Hello, Rohit Patil' })).toBeVisible();
  await page.context().storageState({ path: SIGNED_IN });
});
