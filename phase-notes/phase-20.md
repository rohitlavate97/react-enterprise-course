# Handoff Block – Phase 20

```text title="HANDOFF · Phase 20 complete · COURSE COMPLETE"
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit. All 20 phases delivered.
REPO: tags phase-01..20-end. NEXT: combined PDF of all phases (roadmap + 01–20).

PHASE 20 STOREFRONT v0.4.0: features/checkout (addressSchema: PIN [1-9]\d{5}, mobile [6-9]\d{9}
  after stripping +91/0/spaces; placeOrder action: requireSession, idempotency key = uuid hidden
  field rendered per page view, api('/checkout') with Authorization + x-cart-id +
  idempotency-key, redirect(payment.redirectUrl) outside try; CheckoutForm useActionState).
  Pages /checkout, /checkout/complete (status from backend), /sim-pay/[sessionId] (+ action:
  completePaymentSession → deliverWebhook → refresh() → redirect). STRICT_CSP_PATHS + /checkout
  /sim-pay; proxy PROTECTED /account /checkout; PAYMENT_PROVIDER_ORIGIN appended to form-action.
  mock: payment-provider.ts, signature.ts (HMAC-SHA256 "t.body", header ekart-signature
  t=..,v1=.., 300 s tolerance, timingSafeEqual), webhook-delivery.ts; backend.ts: orders store
  (PENDING_PAYMENT/PAID/PAYMENT_FAILED/...), idempotency map (user:key, fingerprint, 422 on
  reuse), processedEvents, amount check 422, cart cleared on success, GET /orders/{id} 404 for
  others. contract: checkoutResponseDto with isSafeRedirect ('/', https, http localhost).
  output: 'standalone' (70 MB); /api/health {status, service, version=APP_VERSION}.
  97 Vitest tests; floors lines 84 / functions 76 / branches 79 / statements 82.
E2E: tests/checkout.spec.ts (Asha: pay @smoke, decline keeps cart, sign-in required, strict CSP
  on /sim-pay). 42 tests.
ADMIN: contract statuses + REFUNDABLE (PAID, PLACED, PACKED, SHIPPED, DELIVERED); 37 tests.
BACKEND my-ekart/backend (NOT COMPILED: Maven Central blocked): Spring Boot 4.2.0, Java 21,
  starters webmvc/jdbc/flyway/security-oauth2-resource-server/actuator/validation, JdbcClient,
  Jackson 3 (tools.jackson), Flyway V1 schema (paise BIGINT, CHECKs, idempotency_key PK
  (user_id,key), payment_session, processed_event, audit_entry, review) + V2 demo data (bcrypt).
  JWT HS256 with permissions claim → authorities; @PreAuthorize on /api/v1/admin/**; field rule
  product:price. CheckoutService: CLAIM_KEY ON CONFLICT, RESERVE_STOCK conditional, order
  number seq 130000, payment session via PaymentGateway; SimulatedPaymentGateway + SimPayController
  (/sim-pay/{id} HTML, signs and POSTs webhook to itself, 303 to SHOP_URL). PaymentEventService:
  processed_event dedupe, FOR UPDATE, amount check, PAID clears cart, FAILED restocks.
  VERIFIED: 39 SQL statements on PostgreSQL 16; WebhookSignature compiled+run with JDK, vector
  t=1798448400,v1=1d06eaa7…772f equal in TS/Java/Python; javac parse: no syntax errors.
DOCKER: storefront (standalone, node:26-alpine, non-root, HEALTHCHECK /api/health), admin
  (nginx:1.29-alpine, map for Cache-Control, /api proxy, CSP/HSTS), backend (maven → JRE alpine,
  layered jar). compose.yaml: db (no ports), backend :8080, storefront :3000, admin :8081,
  ${VAR:?} secrets; validated with docker compose config. Images NOT built (Docker Hub blocked).
CI/CD: my-ekart.yml + backend job (setup-java@v5, mvn verify) + workflow_call; release.yml on
  v*.*.*: checks (reuse) → images matrix (buildx@v4, login@v4 ghcr, metadata@v6,
  build-push@v7, gha cache, SBOM, provenance) → deploy (environment production, SSH compose pull
  + up --no-build --wait, smoke tests).
FINDINGS: stale header after payment redirect (refresh); form-action applies to redirect after
  form post (provider origin); concurrent key wait 2.03 s; conditional UPDATE + CHECK stop
  oversell; signed wrong-amount → 422; cross-language vector; coverage floor caught 73.6%;
  sim-pay ◐ but nonce OK; soft 404 on unknown session; nginx add_header inheritance trap.
```
