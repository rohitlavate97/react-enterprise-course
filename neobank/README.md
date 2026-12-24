# NeoBank

Retail banking portal – Project 3 of _React: Scratch to Enterprise_ (Phases 13–16). **All money movement is simulated.**

Status: **Phase 16 – performance (v0.4.0, NeoBank complete).** A transaction explorer that searches and sorts a whole year (10,000 rows) in the browser with a virtualised, accessible table and `useDeferredValue`; route-level code splitting with intent prefetching and a pending bar; lazily loaded locales and transfer dialog; the React Compiler 1.0 (every component compiled but the virtual table, which opts out); Core Web Vitals reported from real browsers; and bundle budgets that fail the build.

Phase 15 (real-time, files and enterprise data, v0.3.0): Live updates over Server-Sent Events applied to the TanStack Query cache (patch or invalidate), reconnect with backoff and Last-Event-ID; toasts and a notification centre (Zustand); KYC upload with byte sniffing, progress and cancel (XHR); server-generated statement PDF download; CSV (formula-injection safe) and Excel export; a cursor-paged activity log; a payment-network status page over WebSocket with pause.

Phase 14 (professional UI, v0.2.0): Design tokens (three tiers, light and dark with no `dark:` classes in components), routed overview and account pages, a server-driven transactions table on TanStack Table v9 with its state in the URL, a lazily loaded Recharts chart with a table alternative, i18n (en-IN, en-US, hi-IN) with locale-aware money and dates in the bank's time zone, an accessible transfer dialog with an Idempotency-Key, and Storybook with theme and locale toolbars.

Phase 13 (typed foundation): Money as exact minor units (`bigint`) with the currency in the type, branded ids, discriminated unions for accounts, transactions and async state, a generic `DataTable<Row>`, a polymorphic `Text`, a safe context factory, a schema-typed `useLocalStorage`, and an API client typed end to end from `api/openapi.yaml` (openapi-typescript + openapi-fetch + Zod). In development the API is mocked with MSW.

## TypeScript 7 side by side with 6.0

`tsc` is **TypeScript 7.1** (the native compiler). typescript-eslint and openapi-typescript still need TypeScript's old JavaScript API, so `typescript` is aliased to the official 6.0 compatibility package:

```json
"@typescript/native": "npm:typescript@^7.1.2",
"typescript": "npm:@typescript/typescript6@^6.0.2"
```

`npm run typecheck` uses 7.1; `npm run typecheck:6` runs the same check with 6.0 (`tsc6`).

## Scripts

| Command                   | What it does                                             |
| ------------------------- | -------------------------------------------------------- |
| `npm run dev`             | Development server on http://localhost:5175              |
| `npm run check`           | Type-check (TS 7.1), lint, format check and tests        |
| `npm run typecheck:6`     | The same type-check with TypeScript 6.0                  |
| `npm run build`           | Production build, then the bundle budgets                |
| `npm run build:demo`      | Build with the mock API, for Lighthouse and previews     |
| `npm run preview`         | Serve the last build on http://localhost:4175            |
| `npm run size`            | Check the bundle budgets of the last build               |
| `npm run compiler-report` | What the React Compiler compiled or skipped, and why     |
| `npm run storybook`       | Storybook on http://localhost:6007                       |
| `npm run api:types`       | Regenerate `src/api/schema.d.ts` from `api/openapi.yaml` |

## Structure

```text
src/
├── api/        openapi-fetch client, Zod schemas (tied to generated types), DTO → domain mappers
├── domain/     Money, Account, Transaction: the typed core
├── app/        AppShell, routes (lazy), routeModules (prefetch), webVitals, Settings
├── realtime/   SSE event stream, live event schemas, cache updates, LiveStatus
├── features/   accounts (+ statements), explorer (virtualised ledger), overview,
│               transactions (+ export), transfers,
│               activity (audit log), kyc (uploads), network (WebSocket status page)
├── shared/     ui (design system), notifications (store, Toaster, bell), files (sniff,
│               upload, download), theme, i18n, format, async, context, hooks, types
├── mocks/      MSW handlers, demo ledger, 10,000-row business ledger
scripts/        check-bundle (budgets), compiler-report
└── test/       setup, renderApp
```
