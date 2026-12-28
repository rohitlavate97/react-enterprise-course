import { DEMO_USER } from '../pages/LoginPage';
import { SiteHeader } from '../pages/SiteHeader';
import { expect, SIGNED_IN, test } from './fixtures';

test.describe('signed out', () => {
  test('the account page sends you to sign in and back', async ({ page, loginPage }) => {
    await page.goto('/account');
    await expect(page).toHaveURL('/login?next=%2Faccount');

    await loginPage.signIn(DEMO_USER.email, 'wrong-password');
    await expect(loginPage.error).toBeVisible();
    await expect(loginPage.email).toHaveValue(DEMO_USER.email); // kept after React's form reset
    await expect(loginPage.password).toHaveValue('');

    await loginPage.signIn(DEMO_USER.email, DEMO_USER.password);
    await expect(page).toHaveURL('/account');
  });

  test('an off-site "next" is ignored', async ({ page, loginPage }) => {
    await page.goto('/login?next=//evil.example/phish');
    await loginPage.signIn(DEMO_USER.email, DEMO_USER.password);
    await expect(page).toHaveURL('/account');
  });
});

test.describe('signed in', () => {
  test.use({ storageState: SIGNED_IN });

  test('shows the order history @smoke', async ({ page }) => {
    await page.goto('/account');
    await expect(page.getByRole('heading', { name: 'Hello, Rohit Patil' })).toBeVisible();
    const rows = page.getByRole('table').getByRole('row');
    await expect(rows).toHaveCount(4); // header + 3 orders
    await expect(rows.filter({ hasText: 'EK-2026-118904' })).toContainText('Shipped');
    await new SiteHeader(page).expectSignedInAs(DEMO_USER.firstName);
  });

  test('the session cookie is not readable by page scripts', async ({ page }) => {
    await page.goto('/');
    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === 'ekart_session')).toMatchObject({
      httpOnly: true,
      sameSite: 'Lax',
    });
    expect(await page.evaluate(() => document.cookie)).not.toContain('ekart_session');
  });

  test('signing out ends the session', async ({ page }) => {
    await page.goto('/account');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await page.goto('/account');
    await expect(page).toHaveURL(/\/login/);
  });
});
