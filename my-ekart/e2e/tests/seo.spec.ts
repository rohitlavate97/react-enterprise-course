import { expect, test } from '@playwright/test';

/* What crawlers and link previews receive: the raw HTML, no JavaScript. */

test('product pages carry title, description, canonical URL and structured data', async ({
  request,
}) => {
  const response = await request.get('/products/clean-react');
  expect(response.status()).toBe(200);
  const html = await response.text();

  expect(html).toContain('<title>Clean React | My-Ekart</title>');
  expect(html).toMatch(
    /<link rel="canonical" href="http:\/\/localhost:\d+\/products\/clean-react"\/>/,
  );
  expect(html).toMatch(/<meta property="og:image" content="[^"]+clean-react\.png"/);

  const jsonLd = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)?.[1];
  const data = JSON.parse(jsonLd ?? 'null') as {
    '@type': string;
    offers: { price: string; priceCurrency: string };
  };
  expect(data['@type']).toBe('Product');
  expect(data.offers).toMatchObject({ price: '899.00', priceCurrency: 'INR' });
});

test('private pages are not indexed', async ({ request }) => {
  for (const path of ['/cart', '/login']) {
    expect(await (await request.get(path)).text()).toContain(
      '<meta name="robots" content="noindex"/>',
    );
  }
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /account');
});

test('the sitemap lists every product and category', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml.match(/<loc>/g)).toHaveLength(56); // home, catalogue, 6 categories, 48 products
});

test('security headers are sent', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers).toMatchObject({
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
  });
  expect(headers['x-powered-by']).toBeUndefined();
});
