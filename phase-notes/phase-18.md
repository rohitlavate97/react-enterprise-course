# Phase 18 – Testing and Debugging in Depth: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 18 delivered. My-Ekart storefront v0.2.0 + e2e suite + CI. Next: Phase 19 –
  Enterprise React Architecture (feature modules, RBAC + permission UI, Vite admin app,
  Sentry, CSP with nonces, quality gates, monorepo/microfrontend trade-offs).

REPO: tags phase-01..18-end. NEW .github/workflows/my-ekart.yml (jobs storefront: typecheck
  7+6, lint, format, test:coverage, upload coverage; e2e: build storefront, npm ci e2e,
  playwright install --with-deps chromium, npm run check, playwright test, upload report)
  and projects.yml (matrix peopledesk/opsconsole/neobank/mui-lab: check + build). Actions:
  checkout@v6, setup-node@v6 (node-version-file .nvmrc = 26), upload-artifact@v7.
  mui-lab/.nvmrc added. actionlint not run (download blocked); YAML parsed + commands run.
STOREFRONT: 48 tests in 14 files, ~7 s. src/test/next.ts (createCookieJar, redirectTarget,
  formData). Tests: cart/auth actions (vi.mock next/headers + next/cache), dal, proxy
  (NextRequest; 307 + x-middleware-next), CartLink (await async SC), LoginForm (mock actions),
  catalogue-ui, client.http (MSW 3 setupServer, onUnhandledFrame), + Phase 17 tests.
  Coverage v8: 80.5% lines / 78.0% branches / 73.5% functions / 78.8% statements; floors
  78/75/70/76; script test:coverage. FIXES: CartLink name from content ("Cart 3 items":
  <span>Cart</span>{' '}badge "{n} <sr-only>items</sr-only>"); aria-disabled (not disabled) on
  pending submit in AddToCartForm and LoginForm.
E2E: my-ekart/e2e (port 3100): @playwright/test 1.66.1, @axe-core/playwright 4.14,
  eslint-plugin-playwright (expect-expect patterns 'expect[A-Z]\w*$'), TS 7+6. Config: setup
  project (.auth/rohit.json), desktop-chrome, mobile-chrome (Pixel 7, grep @smoke);
  webServer = CI ? start : build && start, env SESSION_SECRET test value, MOCK_LATENCY_MS 50;
  trace on-first-retry; video CI only (ffmpeg not downloadable here); CHROME_PATH override.
  pages/: SiteHeader, CataloguePage, ProductPage, CartPage, LoginPage (DEMO_USER). tests/:
  fixtures (page objects + expectAccessible), auth.setup, catalogue, cart, account,
  progressive (abort chunk JS), seo (request: title, canonical, og, JSON-LD, noindex,
  robots, sitemap 56, headers), a11y (8 axe scans + skip link + focus after add). 34 tests
  ~36 s; stable: 161/161 at 2 workers, 97/97 at 4 workers.
FINDINGS: Cart3 items; label-in-name failure with aria-label; disabled drops focus; jsdom vs
  Chrome naming; count() flaky 12/20 vs web-first 0/20; unknown slug 200+noindex first visit
  then cached 404 (two robots metas); MSW 3 option rename; coverage gaps = composition
  covered by E2E; sharding verified locally (18 + 17 = 35).
NEXT: Phase 19 – restructure into feature modules; RBAC with permission-based UI and server
  enforcement; my-ekart/admin (Vite + React Router); Sentry; CSP with nonces in proxy;
  quality gates (dependency audit, bundle and coverage gates); monorepo trade-offs.
```
