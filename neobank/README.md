# NeoBank

Retail banking portal – Project 3 of _React: Scratch to Enterprise_ (Phases 13–16). **All money movement is simulated.**

Status: **Phase 13 – typed foundation.** Money as exact minor units (`bigint`) with the currency in the type, branded ids, discriminated unions for accounts, transactions and async state, a generic `DataTable<Row>`, a polymorphic `Text`, a safe context factory, a schema-typed `useLocalStorage`, and an API client typed end to end from `api/openapi.yaml` (openapi-typescript + openapi-fetch + Zod). In development the API is mocked with MSW.

## TypeScript 7 side by side with 6.0

`tsc` is **TypeScript 7.1** (the native compiler). typescript-eslint and openapi-typescript still need TypeScript's old JavaScript API, so `typescript` is aliased to the official 6.0 compatibility package:

```json
"@typescript/native": "npm:typescript@^7.1.2",
"typescript": "npm:@typescript/typescript6@^6.0.2"
```

`npm run typecheck` uses 7.1; `npm run typecheck:6` runs the same check with 6.0 (`tsc6`).

## Scripts

| Command               | What it does                                             |
| --------------------- | -------------------------------------------------------- |
| `npm run dev`         | Development server on http://localhost:5175              |
| `npm run check`       | Type-check (TS 7.1), lint, format check and tests        |
| `npm run typecheck:6` | The same type-check with TypeScript 6.0                  |
| `npm run build`       | Production build                                         |
| `npm run api:types`   | Regenerate `src/api/schema.d.ts` from `api/openapi.yaml` |

## Structure

```text
src/
├── api/        openapi-fetch client, Zod schemas (tied to generated types), DTO → domain mappers
├── domain/     Money, Account, Transaction: the typed core
├── features/   accounts (overview + transactions)
├── shared/     async (AsyncState), ui (DataTable, Text), context, hooks, types (Brand)
├── mocks/      MSW handlers and demo ledger
└── test/       setup, renderApp
```
