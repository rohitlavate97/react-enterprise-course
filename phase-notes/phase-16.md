# Phase 16 – Performance Optimization: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 16 delivered. NeoBank v0.4.0 COMPLETE (Project 3, Phases 13–16).
  Next: Phase 17 – Next.js and the Modern React Ecosystem (Project 4: My-Ekart capstone,
  Phases 17–20).

REPO: tags phase-01..16-end. neobank/ 122 tests, 29 files (TS 7.1 + 6.0 clean); Storybook
  18 stories. Production build: entry 187.5 kB gzip (budget 195), CashflowChart 119.3
  (130), CSS 6.4 (10); 21 files 408.6 kB. `npm run build` runs scripts/check-bundle.mjs.
DEPS ADDED: @tanstack/react-virtual 3.15.4, web-vitals 6.2.3; dev: babel-plugin-react-
  compiler 1.0.0, @rolldown/plugin-babel 0.3.2, @babel/core.
COMPILER: vite.config.ts plugins [react(), babel({ presets: [reactCompilerPreset()] }),
  tailwindcss()] (also in Vitest). scripts/compiler-report.mjs: 95 files, 64 compiled,
  1 not (VirtualLedgerTable, 'use no memo' + eslint-disable incompatible-library).
  1.0 cannot compile BigInt literals, try/finally, import() in components → isNegative /
  totalMinor in domain, transactions/export/runExport.ts. Build 1.4 s → 5.7 s (Rust
  experimental 1.8 s); entry +5.3 kB gzip; open dialog 72 → 48 ms (4x CPU).
CONTRACT: GET /accounts/{accountId}/ledger?year (array of Transaction, unpaged; 10,000 for
  acc-1002 in 2026); POST /rum (VitalsSample[] max 50, 202).
EXPLORER: /accounts/:id/explorer – ledgerQuery.ts (LEDGER_YEAR 2026, ledgerQueryOptions,
  buildIndex, queryLedger toSorted, summarise exact, failed excluded), VirtualLedgerTable
  (TanStack Virtual, ROW_HEIGHT 44, overscan 8, real <table> + spacer rows, aria-rowcount/
  rowindex, focusable region), ExplorerPage (useDeferredValue, isStale → aria-busy +
  "Updating results…"). Naive 7.3 s / 50,077 nodes / 1.9 s per key → 2.0 s / 206 / 64 ms.
SPLITTING: app/routeModules.ts (moduleFor, prefetchRoute); routes.tsx createRoutes(qc):
  index eager + loader queryClient.query(accountsQuery()).catch; others route.lazy.
  AppShell: NavLink prefetch on mouseenter/focus, useNavigation pending bar + aria-busy,
  TransferDialog React.lazy mounted on first intent. AccountCard onIntent prefetches route +
  transactionsFetch. i18n: only en-IN bundled; loadMessages/ensureLocale; main.tsx preloads
  saved locale with the mock API; {{count, number}}. TanStack Query 5.108: use
  queryClient.query() (prefetchQuery etc. deprecated).
VITALS: app/webVitals.ts (onLCP/INP/CLS/FCP/TTFB → queue, sendBeacon on hidden, page
  templates, window.__vitals in demo). Scripts: build:demo, preview :4175, size,
  compiler-report.
FINDINGS: Lighthouse simulated said split build worse (66 vs 73), devtools throttling
  equal/better (LCP 5.38 vs 5.60 s) → alternate A/B, medians; search 0.22 ms (index not
  worth 52 ms build); \p{M} for Devanagari tokens; jsdom virtualizer needs clientHeight/
  offsetHeight stubs; lazy chunks + compiler made cold-cache tests exceed findBy's 1 s →
  configure({ asyncUtilTimeout: 5000 }) in test/setup.ts, Vitest testTimeout 15 s; rangeExtractor keeps aria-activedescendant target rendered; LCP =
  net-position dd (render delay ~700 ms); CLS 0.0005 bell; axe clean (explorer, both
  themes).
NEXT: Phase 17 – Next.js 16.5 (App Router): Server vs Client Components, caching and
  rendering strategies, Server Actions, auth; start My-Ekart.
```
