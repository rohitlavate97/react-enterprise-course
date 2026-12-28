# My-Ekart backend

Spring Boot 4.2 (Java 21), PostgreSQL 16, Flyway, Spring Security (JWT resource server), JdbcClient. It implements the REST contract that the storefront's mock and the admin's mock implement, so both apps switch to it with configuration only.

> **Course note.** This service was written in an environment without access to Maven Central, so it was **not compiled or run there**. What was checked: every SQL statement against PostgreSQL 16 with the real migrations; the webhook signature class compiled and run with the JDK alone (and byte-for-byte equal to the storefront's); the Java sources parsed by `javac`. Run `mvn verify` before trusting it.

```bash
docker compose up db -d          # from my-ekart/ (needs .env)
export DATABASE_PASSWORD=… JWT_SECRET=$(openssl rand -base64 32) PAYMENT_WEBHOOK_SECRET=$(openssl rand -base64 32)
mvn spring-boot:run              # http://localhost:8080
mvn verify                       # unit tests + Testcontainers integration tests (needs Docker)
```

| Path | What |
|---|---|
| `GET /api/v1/categories`, `/products`, `/products/{slug}[/availability|/reviews]` | Catalogue (public) |
| `/api/v1/cart[/items[/{lineId}]]` | Anonymous cart, `X-Cart-Id` header from the storefront's server |
| `POST /api/v1/auth/login`, `POST /api/v1/admin/auth/login` | Customer and staff sign-in → JWT |
| `GET /api/v1/orders[/{id}]` | The caller's orders |
| `POST /api/v1/checkout` | Order + payment session; `Idempotency-Key` required |
| `POST /api/v1/payments/webhook` | Provider events, `ekart-signature` HMAC |
| `/sim-pay/{id}` | **SIMULATED** provider's hosted page (`PAYMENTS_SIMULATED=true`) |
| `/api/v1/admin/**` | Admin API, `@PreAuthorize` per permission |
| `/actuator/health/{liveness,readiness}`, `/actuator/prometheus` | Operations |

Payments are simulated: no provider is called and no money moves.
