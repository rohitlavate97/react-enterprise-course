# My-Ekart Admin

The back office for My-Ekart (Phase 19): products, orders and refunds, the audit log and staff, with role-based access control. Vite 8, React 19.3, React Router 8, TanStack Query 5, Zod 4, Tailwind 4, Sentry 11.

```bash
npm install
npm run dev      # http://localhost:5177, with the mock API (MSW)
npm run check    # types, lint, format, tests
npm run build    # production build + bundle budget
```

Demo accounts, password `admin-demo-2026`:

| Email             | Role              | Can                                             |
| ----------------- | ----------------- | ----------------------------------------------- |
| `admin@ekart.dev` | Administrator     | everything                                      |
| `meera@ekart.dev` | Catalogue manager | edit products and prices, read orders and audit |
| `kabir@ekart.dev` | Catalogue editor  | edit products, not prices                       |
| `sana@ekart.dev`  | Support           | read products and orders, refund orders         |

## Access control

The server decides; the UI follows. Every API handler checks the caller's permission (`src/mocks/handlers.ts`, and in Phase 20 the Spring Boot service); changing a price is a separate permission checked on the field. The UI hides what a role cannot use (`<Can>`, `usePermission`, `RequirePermission`, the filtered menu) so staff are not offered actions that will fail. `src/mocks/handlers.test.ts` calls the API directly to prove the server refuses.

## Structure

`src/app` (routes, shell, error boundary), `src/features/*` (each with an `index.ts` public API), `src/shared` (API client and contract, auth, UI, observability). ESLint enforces the boundaries.

## Monitoring

Set `VITE_SENTRY_DSN` (and `VITE_RELEASE`) to report errors to Sentry. The SDK loads only then, as a separate chunk; events are scrubbed of emails, tokens and query strings before they leave the browser. Without a DSN, errors go to the console only.
