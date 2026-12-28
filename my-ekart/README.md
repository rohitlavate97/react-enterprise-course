# My-Ekart

The course capstone (Phases 17–20): a full-stack e-commerce system. **Orders and payments are simulated.**

| Folder        | What                                                        | From     |
| ------------- | ----------------------------------------------------------- | -------- |
| `storefront/` | Public shop in Next.js 16 (App Router, Cache Components)    | Phase 17 |
| `admin/`      | Back office in Vite + React Router (products, orders, RBAC) | Phase 19 |
| `e2e/`        | Playwright end-to-end tests, run in GitHub Actions          | Phase 18 |
| `backend/`    | Spring Boot 4.2 + PostgreSQL 16 REST API (see its README)   | Phase 20 |

By default the storefront talks to an in-process mock of the backend that implements the same REST contract (`storefront/src/mock/backend.ts`). Setting `EKART_API_URL` switches it to the Spring Boot backend with no other change.

## Running everything (Phase 20)

```bash
cp .env.example .env        # fill in the secrets: openssl rand -base64 32
docker compose up --build   # storefront :3000 · admin :8081 · backend :8080
```

Checkout uses a **simulated** payment provider: no money moves. `.github/workflows/release.yml` builds the three images on a `v*` tag, pushes them to GHCR and deploys after an approval.
