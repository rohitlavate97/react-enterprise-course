# Handoff Block – Phase 19

```text title="HANDOFF · Phase 19 complete"
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 19 delivered. My-Ekart storefront v0.3.0 (feature modules, tiered CSP, logging)
  + NEW my-ekart/admin v0.1.0 (Vite back office, RBAC, Sentry) + CI gates. Next: Phase 20 –
  Capstone: Spring Boot backend, Docker, CI/CD pipeline, deployment, payment architecture.

REPO: tag phase-19-end. STOREFRONT src/: app/ (routes, _components/SiteHeader+SiteFooter,
  api/csp-report), features/{catalogue,cart,auth,account} each index.ts + server.ts
  ('server-only'), shared/{api,lib,security,observability}, mock/, proxy.ts,
  instrumentation.ts. ESLint: import/no-restricted-paths zones (shared ↛ features/app;
  features ↛ app; mock only from client; app + other features → entry files only) +
  import/no-cycle; off for tests. toProduct moved to catalogue/mappers.ts (broke a cycle).
  CSP: shared/security/csp.ts; STRICT_CSP_PATHS /login /account /cart → nonce +
  'strict-dynamic', pages instant=false + await connection() (ƒ); catalogue keeps PPR with
  'unsafe-inline'; other directives strict; report-uri /api/csp-report. Logger: JSON lines,
  redact by key, console.log (Edge-safe). onRequestError logs digest + path w/o query.
  58 Vitest tests; floors lines 78 / functions 70 / branches 75 / statements 76.
  E2E 37 (security.spec.ts: nonce on /login scripts, injected img onerror blocked on /cart,
  catalogue policy).
ADMIN my-ekart/admin (port 5177, preview 4176): react 19.3, react-router 8.5, TanStack Query
  5.108, zod 4.6, tailwind 4.3, @sentry/react 11.29, msw 3.0, vitest 5.1, TS 7+6, eslint 10
  + import-x zones. Roles ADMIN / CATALOG_MANAGER / CATALOG_EDITOR / SUPPORT; permissions
  product:read|write|price, order:read|refund, user:read, audit:read. mocks/handlers.ts:
  authorize() on every endpoint, field rule price → product:price, audit entries, 409 on
  double refund. UI: <Can>, usePermission, RequireAuth/RequirePermission, NAV list drives
  menu + guards; aria-label on row actions (jsdom naming). Session in memory only.
  QueryCache/MutationCache report non-4xx; RouteError per route. Sentry: lazy via
  shared/observability/sentrySdk.ts re-exports; dataCollection all off; beforeSend scrub;
  queue ≤20 before load. 37 tests ~8 s; coverage 93/93/83/90, floors 90/88/80/87.
  Budgets: entry 148 / chunk 33 / CSS 4 kB gzip (now 141 / 31 / 3.4).
CI my-ekart.yml: storefront (+ npm audit --audit-level=high --omit=dev), admin job (audit,
  typecheck 7+6, lint, format, test:coverage, build+budget), dependency-review@v4 on PRs
  (fail-on-severity high, deny GPL-3.0/AGPL-3.0), e2e.
FINDINGS: cycle found; zone hole (app → feature internals) found by rule tests; docs SRI
  example broke PPR (10 violations); nonce + PPR = 9 shell scripts without nonce; V4 87 vs
  V1 91 req/s; injected onerror blocked on strict route; page.evaluate bypasses CSP; Sentry
  11 sendDefaultPii → dataCollection; lazy import 153 kB → 31 kB via re-export module;
  jsdom "Refundorder"; process.stdout breaks Edge instrumentation build.
NEXT: Phase 20 – my-ekart/backend (Spring Boot 4.2 + PostgreSQL) on the same contract,
  admin auth via backend (refresh cookie), Spring Security permissions mirroring
  ROLE_PERMISSIONS, Docker multi-stage + nginx, docker-compose, full CI/CD with image
  build, deployment, OpenTelemetry/logs, simulated payments vs real provider (hosted
  checkout, webhooks, idempotency, PCI scope). Then the combined PDF of all phases.
```
