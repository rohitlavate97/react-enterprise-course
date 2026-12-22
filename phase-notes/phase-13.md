# Phase 13 – Advanced TypeScript with React: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 13 delivered. NeoBank started (v0.1.0). Next: Phase 14 – Professional UI
  Development (NeoBank UI).

REPO: tags phase-01..13-end. neobank/ NEW: 39 tests, 10 files; opsconsole v1.0.0 and
  peopledesk unchanged. NeoBank bundle 108.9 kB gzip (357 kB min). Port 5175.
TYPESCRIPT: TS 7.1.2 is npm latest (7.0 Jul 2026, 7.1 Dec 2026). neobank devDeps:
  "@typescript/native": "npm:typescript@^7.1.2" (tsc), "typescript":
  "npm:@typescript/typescript6@^6.0.2" (tsc6, for typescript-eslint 8.77 peer <6.1 and
  openapi-typescript peer ^5 via override "$typescript"). Scripts typecheck (7.1),
  typecheck:6. Measured: OpsConsole tsc -b --force 9.8-12.5 s (6.0.3) vs 2.0-2.2 s (7.1.2),
  0 errors unchanged; NeoBank 8.3-10.2 s vs 1.8-2.1 s. baseUrl TS5102 removed; 7.1
  distributive conditional TS2344 reproduced + fix.
TSCONFIG (neobank app): OpsConsole's + exactOptionalPropertyTypes,
  noPropertyAccessFromIndexSignature; ESLint + switch-exhaustiveness-check.
CONTRACT neobank/api/openapi.yaml: GET /accounts (Account oneOf Savings|Current|CreditCard,
  discriminator type WITH mapping), GET /accounts/{accountId}/transactions (page,size,
  direction,q; PagedModel); Money {amount decimal string, currency INR|USD}; Problem.
DOMAIN: shared/types/brand (Brand<T,N> unique symbol); domain/money (Money<C> bigint minor,
  unique-symbol brand, parseMoney/moneyFromMinor/zero/addMoney+subtract+compare with
  NoInfer, sumMoney, negate, toDecimalString `${number}`, formatMoney Intl en-IN string);
  domain/account (AccountId, union kind savings|current|creditCard, ACCOUNT_KIND_LABELS,
  availableToSpend); domain/transaction (TransactionId, union by status, failureReason only
  on failed, signedAmount); shared/assert assertNever.
API: api/client (openapi-fetch createClient<paths>, absolute baseUrl, fetch looked up per
  call), errors (ApiError declared fields, apiErrorFromResponse, parseBody), schemas (Zod
  satisfies generated; failureReason exactOptional), mappers (DTO→domain, CATEGORIES
  satisfies Record), accounts (listAccounts, listTransactions, TransactionQuery from paths,
  Page<T>).
SHARED: async/asyncState (AsyncState<T,E>, matchAsync, fromQuery), ui/columns (SortableKey,
  FieldColumn distributive, DisplayColumn `display:${string}`, sortRows), ui/DataTable
  (generic, aria-sort, documented correlated-union cast), ui/Text (polymorphic as),
  context/createSafeContext, hooks/useLocalStorage(key, zodSchema, fallback).
FEATURE: features/accounts AccountsPage (AsyncState, selected id in localStorage validated
  + branded), AccountCard (kind switch), TransactionsTable (DataTable<Transaction>, sort).
MOCKS: 4 accounts (3 INR, 1 USD), 180 txs (60 per INR account; #1 pending, #5 failed).
FINDINGS: OpsConsole clean on TS 7.1 ~5x faster; tools need TS 6 API (side by side);
  baseUrl/distributive changes; discriminator without mapping → never; parameter
  properties vs erasableSyntaxOnly; Zod optional vs exactOptionalPropertyTypes
  (exactOptional); openapi-fetch captured fetch at import; correlated union; XOR props
  for unions; NoInfer on callbacks; setState-in-effect lint.
NEXT: Phase 14 – design system, accounts overview, transactions table (TanStack Table),
  charts, currency/i18n, dark mode, accessible transfer dialog, Storybook for NeoBank,
  router.
```
