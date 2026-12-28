# My-Ekart storefront

The public shop: Next.js 16.5 with the App Router, Cache Components (Partial Prerendering), Server Actions and the React Compiler. Phase 17 of _React: Scratch to Enterprise_. **Orders and payments are simulated.**

## Run it

```bash
npm install
npm run setup      # creates .env.local with a random SESSION_SECRET
npm run dev        # http://localhost:3000
npm run check      # route types, TS 7.1, ESLint, Prettier, Vitest
npm run test:coverage   # with coverage floors (vitest.config.ts)
npm run build && npm start
```

Demo account: `rohit@example.com` / `ekart-demo-2026`.

## How it is put together

The code is organised by feature (Phase 19). `src/app` holds routes only; each feature in `src/features` exposes a public API in `index.ts` (safe anywhere) and `server.ts` (`server-only`); `src/shared` holds code with no feature knowledge. ESLint enforces the boundaries (`import/no-restricted-paths`, `import/no-cycle`).

| Concern              | Where                                                  | How                                                                |
| -------------------- | ------------------------------------------------------ | ------------------------------------------------------------------ |
| Catalogue data       | `src/features/catalogue/server/catalog.ts`             | `'use cache'` + `cacheLife` + `cacheTag`: part of the static shell |
| Live stock           | `getAvailability` in the catalogue feature             | `connection()`, uncached, streamed behind `<Suspense>`             |
| Backend access (BFF) | `src/shared/api/client.ts`, `contract.ts`              | Server-only client, every response validated with Zod              |
| Mock backend         | `src/mock/`                                            | Same contract as the Spring Boot service of Phase 20               |
| Cart                 | `src/features/cart/`                                   | Server Actions, httpOnly cart-id cookie, `refresh()`               |
| Sign-in and account  | `src/features/auth/`, `src/features/account/`          | Encrypted session cookie (JWE), Data Access Layer, `src/proxy.ts`  |
| Security headers     | `src/proxy.ts`, `src/shared/security/csp.ts`           | Nonce CSP on sign-in, account and cart; standard CSP elsewhere     |
| Logging              | `src/shared/observability/`, `src/instrumentation.ts`  | JSON lines with redaction; `onRequestError`; CSP reports           |
| SEO                  | `generateMetadata`, `sitemap.ts`, `robots.ts`, JSON-LD | Product pages prerendered with `generateStaticParams`              |

## Environment

See `.env.example`. `SESSION_SECRET` is required; `EKART_API_URL` points at a real backend (empty = mock); `MOCK_LATENCY_MS` slows the mock down to show streaming.

## Tests

Unit and integration tests run in Vitest (`src/**/*.test.ts(x)`): pure logic, the mock backend through the real client and contract, Server Actions and the DAL with `next/headers` replaced by a cookie jar (`src/test/next.ts`), the HTTP client against MSW, the proxy with `NextRequest`, and Client and leaf Server Components with Testing Library. End-to-end tests are in `../e2e`.
