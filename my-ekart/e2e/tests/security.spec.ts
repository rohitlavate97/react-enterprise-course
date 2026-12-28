import { expect, test } from '@playwright/test';

/* The Content-Security-Policy levels from shared/security/csp.ts, in a real browser. */

test('strict routes send a nonce-based policy and every script carries the nonce', async ({
  page,
}) => {
  const response = await page.goto('/login');
  const csp = response?.headers()['content-security-policy'] ?? '';
  const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
  expect(nonce).toBeDefined();
  expect(/script-src [^;]*/.exec(csp)?.[0]).not.toContain("'unsafe-inline'");
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  const withoutNonce = await page.evaluate(
    () => [...document.scripts].filter((s) => !s.nonce).length,
  );
  expect(withoutNonce).toBe(0);
});

test('an injected inline handler does not run on a strict route', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) violations.push(message.text());
  });
  await page.goto('/cart');
  await expect(page.getByRole('heading', { name: 'Your cart' })).toBeVisible();
  // What an HTML-injection bug would insert:
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<img src="/missing.png" onerror="window.__pwned = true">',
    );
  });
  await expect.poll(() => violations.length).toBeGreaterThan(0);
  expect(await page.evaluate(() => (window as { __pwned?: boolean }).__pwned)).toBeUndefined();
});

test('catalogue pages keep their static shell, with a policy that still blocks plugins and framing', async ({
  request,
}) => {
  const response = await request.get('/products/clean-react');
  const csp = response.headers()['content-security-policy'] ?? '';
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toContain('nonce-');
});
