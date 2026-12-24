# Phase 17 – Next.js and the Modern React Ecosystem: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 17 delivered. My-Ekart storefront v0.1.0 (Next.js). Next: Phase 18 – Testing and
  Debugging in Depth (My-Ekart test suite: unit, integration, Playwright E2E in CI).

REPO: tags phase-01..17-end. NeoBank complete (v0.4.0). New: my-ekart/README.md and
  my-ekart/storefront/ (port 3000): Next.js 16.5.3 (Turbopack), React 19.3.1, reactCompiler,
  cacheComponents + partialPrefetching, Tailwind 4.3 via @tailwindcss/turbopack, TS 7.1 native
  (`tsc`) + 6.0 (`tsc6`; typescript aliased), ESLint eslint-config-next 16.5 + prettier, Vitest 5
  (node env; jsdom per file), "type": "module". 20 tests in 6 files. Scripts: setup (creates
  .env.local with SESSION_SECRET), typecheck = next typegen && tsc, check, build, start.
  Self-hosted Inter (next/font/local) – Google Fonts unreachable at build.
DEPS: jose 6.3, zod 4.6, server-only, clsx; dev: @fontsource-variable/inter (font source).
ARCHITECTURE: src/server/api/contract.ts (Zod: money string, product, page, availability,
  review, cart, user/login, order, problem), client.ts (api(path, schema, opts): EKART_API_URL
  → fetch /api/v1, else in-process mock; ApiError with Problem). mock/backend.ts + seed.json
  (6 categories, 48 products, images public/products/*.png; carts by X-Cart-Id; users
  rohit@/asha@example.com password ekart-demo-2026; Bearer tokens; orders; MOCK_LATENCY_MS
  default 120). catalog.ts: getCategories('days', tag categories), getProduct('hours',
  products + product:slug), searchProducts(filters) ('hours'), getAllSlugs, getReviews
  ('hours', reviews:slug), getAvailability (connection(), uncached). lib: money (paise ints,
  parseAmount/toAmount/formatPrice/discountPercent ≥1%), filters (zod URL state, DEFAULT_FILTERS,
  filtersToQuery), safe-redirect, site, types.
PAGES: / (cached + cart hole), /products (searchParams promise into Suspense; GET filter form;
  pagination), /c/[category] (generateStaticParams; params read inside Suspense), /products/
  [slug] (generateStaticParams, generateMetadata, JSON-LD escaped, image preload, details in
  Suspense, Availability streamed with AddToCartForm, Reviews cached), /cart (forms →
  updateCartLine), /login (LoginForm useActionState; safeNextPath), /account (requireSession,
  /orders with Bearer), sitemap.ts (56 URLs), robots.ts, icon.svg, error.tsx (retry prop),
  not-found.tsx. Header: cached categories + Suspense CartLink/AccountLink.
ACTIONS/AUTH: cart/actions.ts addToCart (useActionState state, refresh()), updateCartLine
  (0 removes); auth/session.ts JWE dir/A256GCM cookie ekart_session (httpOnly, secure in prod,
  lax); dal.ts getSession (React cache), getCurrentUser, requireSession(next); proxy.ts
  matcher /account/:path*; next.config headers (nosniff, referrer, DENY, permissions).
FINDINGS: build error for request data outside Suspense; dev instant-navigation insight for
  params above Suspense; 0 ms mock without connection() froze stock into HTML; first byte
  4–20 ms vs complete 136 ms; JS off → streamed parts hidden, bundles blocked → forms still
  POST; React 19 form reset; "Failed to find Server Action" on version skew; Lighthouse
  product 97 / LCP 0.92 s, catalogue LCP 2.17 s, NeoBank 66–73 / 3.5–3.9 s; ~150 kB gzip JS
  (React + router); RSC payload 72% of HTML (55 kB → 8 kB gzip); axe clean after heading-order
  fix; create-next-app pins TS 5 / @types/node 20. Admin app moved to Phase 19.
NEXT: Phase 18 – testing strategy, MSW in tests, Playwright (page objects, fixtures, auth
  state), accessibility tests, coverage, flaky-test prevention, GitHub Actions; my-ekart/e2e/.
```
