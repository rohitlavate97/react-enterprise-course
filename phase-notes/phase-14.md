# Phase 14 – Professional UI Development: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 14 delivered. NeoBank v0.2.0 (professional UI). Next: Phase 15 – Real-Time,
  Files and Enterprise Data Features (NeoBank).

REPO: tags phase-01..14-end. neobank/ 78 tests, 18 files (TS 7.1 + 6.0 clean); Storybook
  11.1 (15 stories, port 6007); mui-lab/ NEW (MUI 9.6 comparison, 3 tests, port 5176).
  Bundle: main 207.4 kB gzip (was 108.9), CSS 5.9 kB, CashflowChart lazy 120.3 kB.
DEPS ADDED (neobank): @tanstack/react-table 9.3.7, recharts 3.11.3, react-is 19.3.1 (direct:
  17.0.2 had crept in and does not recognise React 19 elements), i18next 27.2.16,
  react-i18next 18.0.4, react-router 8.5.5, react-hook-form 7.94, @hookform/resolvers 7.0.26,
  clsx 2.1.1, tailwind-merge 3.7.3; storybook + addon-docs/a11y + eslint plugin 11.1.0.
CONTRACT: transactions + status (TransactionStatus) + sort ('bookedAt|amount,asc|desc');
  GET /accounts/{id}/insights?months (monthly in/out, byCategory); GET /beneficiaries;
  POST /transfers (Idempotency-Key uuid header; 202 Transfer PENDING; 409
  IDEMPOTENCY_CONFLICT; 422 INSUFFICIENT_FUNDS|CURRENCY_MISMATCH|...); Problem.code.
TOKENS (src/index.css): primitives = Tailwind palette; semantic --nb-* in :root and .dark;
  @theme inline → bg-canvas/surface/surface-muted, text-fg/fg-muted, border-line/line-strong,
  accent(+hover,-fg,-soft,-soft-fg), positive/negative/warning(+soft), focus, chart-in/out;
  radius-card, shadow-card; @utility amount; :focus-visible token outline; Devanagari
  fonts. Measured contrast table all pass (fixed line-strong slate-500, chart-out rose-500).
  0 dark: classes in components (OpsConsole 146).
UI (shared/ui): cn (clsx+tailwind-merge), Button (variants, isPending → aria-disabled),
  Card, Badge (tones), Field (TextField/SelectField, useId, aria-describedby), Dialog
  (native, Dialog.module.css: backdrop, @starting-style, reduced motion), Skeleton,
  PageHeading (h1 tabIndex -1 + <title>), icons. theme/ = OpsConsole ThemeProvider
  ('neobank:theme'). index.html inline script sets .dark and lang before paint.
APP: App(queryClient, router); routes: / Overview, /accounts/:accountId AccountPage, *
  NotFound; AppShell (skip link, header nav, Settings selects, New transfer, banner in
  header, TransferContext), RouteFocus (focus main h1 on pathname change).
I18N: shared/i18n i18n.ts (createI18n per app, LOCALES en-IN|en-US|hi-IN, fallback en-IN,
  initAsync false, escapeValue false), typed keys (i18next.d.ts), messages.ts (Messages,
  DeepPartial), locales en-IN (source), hi-IN (satisfies Messages), en-US (partial:
  "Checking account"); LocaleProvider (i18n + formatters + html lang + 'neobank:locale');
  useLocale/useFormatters.
FORMAT: shared/format/formatters.ts getFormatters(locale, tz='Asia/Kolkata') cached: money,
  signedMoney, compactMoney, date (plain dates as UTC), dateTime, month(MonthKey), percent,
  number.
FEATURES: overview (OverviewPage: netPositionByCurrency, AccountCard grid, InsightsPanel
  with lazy Recharts CashflowChart + table alternative + CategoryBreakdown list);
  transactions (TransactionsTable: TanStack v9 tableFeatures sorting/pagination/visibility,
  manual*, rowCount, helper.columns(); URL state transactionsSearch Zod .catch, 1-based page,
  debounced q with replace; ColumnMenu Popover API; visibility in localStorage);
  transfers (TransferDialog edit→review→done, RHF+zod makeTransferSchema(accounts,payees),
  keys as messages, normaliseAmount, idempotency key per reviewed request, server errors by
  code, focus per step).
MOCKS: resettable db (resetDb after each test), 60 txs per INR account every 72 h (6 months),
  4 beneficiaries (3 INR, 1 USD), insights in IST, idempotent transfers in minor units.
TESTS: test/popoverPolyfill (jsdom hides popovers, cannot open), dialogPolyfill,
  ResizeObserver stub; html class/lang reset after each test.
FINDINGS: TanStack v9 API + helper.columns TS2322; 146→0 dark:; contrast caught 2 light
  failures axe could not see; axe 4.14 one region violation fixed; react-is 17 vs React 19;
  Recharts chunk 120 kB (own RTK/immer); same instant 21/22 Dec; Intl details (₹50K/₹1L,
  Sept, Latin digits in hi-IN, कल, 0 is "one" in Hindi); Storybook untrusted Escape; content
  vs chrome; bundle 108.9 → 207.4 kB gzip (router, i18next, RHF, tailwind-merge, table).
NEXT: Phase 15 – SSE live transactions and transfer status (PENDING → COMPLETED) into the
  Query cache, notifications/toasts (home), beneficiary OTP, KYC upload with progress,
  statement PDF download, Excel/PDF export, audit-log UI, monitoring dashboard.
```
