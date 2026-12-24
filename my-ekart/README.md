# My-Ekart

The course capstone (Phases 17–20): a full-stack e-commerce system. **Orders and payments are simulated.**

| Folder        | What                                                        | From     |
| ------------- | ----------------------------------------------------------- | -------- |
| `storefront/` | Public shop in Next.js 16 (App Router, Cache Components)    | Phase 17 |
| `admin/`      | Back office in Vite + React Router (products, orders, RBAC) | Phase 19 |
| `e2e/`        | Playwright end-to-end tests                                 | Phase 18 |
| `backend/`    | Spring Boot 4.2 + PostgreSQL reference, Docker, CI          | Phase 20 |

Until Phase 20 the storefront talks to an in-process mock of the backend that implements the same REST contract (`storefront/src/server/mock/backend.ts`). Setting `EKART_API_URL` switches it to a real backend with no other change.
