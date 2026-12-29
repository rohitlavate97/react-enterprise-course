<div align="center">

# React Scratch-to-Enterprise — Interactive Companion Repo

**20 progressive phases · 4 production-style apps + 1 UI lab · React 19, TypeScript 6/7, Next.js 16, Spring Boot 4.2**

[![Projects CI](https://github.com/rohitlavate97/react-enterprise-course/actions/workflows/projects.yml/badge.svg)](https://github.com/rohitlavate97/react-enterprise-course/actions/workflows/projects.yml)
[![My-Ekart CI](https://github.com/rohitlavate97/react-enterprise-course/actions/workflows/my-ekart.yml/badge.svg)](https://github.com/rohitlavate97/react-enterprise-course/actions/workflows/my-ekart.yml)
[![Release](https://github.com/rohitlavate97/react-enterprise-course/actions/workflows/release.yml/badge.svg)](https://github.com/rohitlavate97/react-enterprise-course/actions/workflows/release.yml)
![Node](https://img.shields.io/badge/Node-%3E%3D22.12%20(LTS%2026)-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=111)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0%20%26%207.1-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=nextdotjs&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2%20%7C%20Java%2021-6DB33F?logo=springboot&logoColor=white)

[Course Map](#course-map) · [Project Launchers](#interactive-project-launchers) · [20-Phase Explorer](#interactive-20-phase-explorer) · [My-Ekart Architecture](#my-ekart-architecture) · [Time-Travel Tags](#time-travel-between-phases) · [CI/CD Gates](#cicd-quality-gates)

</div>

> [!NOTE]
> **How to use this README:** Expand any **Project Launcher** or **Phase Group** below to reveal copy-ready setup commands, demo logins, ports, architecture diagrams, and direct links to every phase tag (`phase-01-end` through `phase-20-end`). All money movement in **NeoBank** and **My-Ekart** is simulated.

---

## Course Map

```mermaid
flowchart LR
    P1["<b>1. PeopleDesk</b><br/>Phases 01–07 · v0.7.0<br/>Vite · React 19 · RHF · Zod"]
    P2["<b>2. OpsConsole</b><br/>Phases 08–12 · v1.0.0<br/>Router 8 · Query · Zustand · RTK"]
    P3["<b>3. NeoBank</b><br/>Phases 13–16 · v0.4.0<br/>TS 7.1 · SSE · Virtual · Compiler"]
    L1["<b>MUI Lab</b><br/>Phase 14 · v1.0.0<br/>Material UI 9 Comparison"]
    P4["<b>4. My-Ekart Capstone</b><br/>Phases 17–20<br/>Next 16 · Admin RBAC · Spring Boot 4.2"]

    P1 --> P2 --> P3 --> P4
    P2 --> L1
```

| Project | Folder | Phases | Local Ports | Status |
| :--- | :--- | :---: | :--- | :--- |
| **PeopleDesk** | [`peopledesk/`](./peopledesk/) | 01–07 | `:5173` | Complete (`v0.7.0`) |
| **OpsConsole** | [`opsconsole/`](./opsconsole/) | 08–12 | `:5174` · Storybook `:6006` | Complete (`v1.0.0`) |
| **NeoBank** | [`neobank/`](./neobank/) | 13–16 | `:5175` · Preview `:4175` · Storybook `:6007` | Complete (`v0.4.0`) |
| **MUI Lab** | [`mui-lab/`](./mui-lab/) | 14 | `:5176` | Complete (`v1.0.0`) |
| **My-Ekart** | [`my-ekart/`](./my-ekart/) | 17–20 | Storefront `:3000` · Admin `:5177`/`:8081` · API `:8080` | Complete (Capstone) |

---

## Interactive Project Launchers

> [!TIP]
> Each folder pins **Node 26** in `.nvmrc` (minimum `>=22.12.0`). Click any project below to reveal commands, ports, and demo credentials.

<details>
<summary><b>1. PeopleDesk — Employee Management System</b> (<code>peopledesk/</code> · Phases 01–07 · <code>:5173</code>)</summary>

Directory with mock API, Zod-validated editor (React Hook Form), four-step onboarding wizard (field array, dependent field, file upload), and an invite form using React 19 Actions.

```bash
cd peopledesk
npm install
npm run dev        # http://localhost:5173
npm run check      # typecheck + eslint + prettier + vitest
npm run coverage   # coverage report
npm run build      # production bundle in dist/
```

- **Project guide:** [`peopledesk/README.md`](./peopledesk/README.md)
- **End snapshot:** [`phase-07-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-07-end)

</details>

<details>
<summary><b>2. OpsConsole — Operations Admin Dashboard</b> (<code>opsconsole/</code> · Phases 08–12 · <code>:5174</code> / Storybook <code>:6006</code>)</summary>

Compound UI library + Storybook 11 (with a11y checks), React Router 8 data mode loaders/actions, OpenAPI-typed Axios client with token refresh + MSW, Suspense/error boundaries, Zustand cross-tab session/preferences, and Redux Toolkit inbox + invite wizard.

```bash
cd opsconsole
npm install
npm run dev        # http://localhost:5174 (mocked with MSW)
npm run storybook  # http://localhost:6006
npm run check      # typecheck + lint + format + tests (includes Storybook axe stories)
npm run api:types  # regenerate src/api/schema.d.ts from api/openapi.yaml
```

| Demo User | Role | Password |
| :--- | :--- | :--- |
| `priya.nair@opsconsole.dev` | Administrator | `opsconsole` |
| `arjun.mehta@opsconsole.dev` | Operator | `opsconsole` |
| `fatima.shaikh@opsconsole.dev` | Viewer | `opsconsole` |

- **Project guide:** [`opsconsole/README.md`](./opsconsole/README.md)
- **End snapshot:** [`phase-12-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-12-end)

</details>

<details>
<summary><b>3. NeoBank — Retail Banking Portal</b> (<code>neobank/</code> · Phases 13–16 · <code>:5175</code> / Storybook <code>:6007</code>)</summary>

`bigint` Money domain model, TypeScript 7.1 side-by-side with 6.0, three-tier dark/light design tokens, i18n (`en-IN`, `en-US`, `hi-IN`), SSE live Query cache updates, KYC upload progress, PDF/CSV/Excel exports, WebSocket status, 10,000-row virtualized explorer, React Compiler 1.0, Web Vitals, and bundle budgets. *All money movement is simulated.*

```bash
cd neobank
npm install
npm run dev              # http://localhost:5175
npm run storybook        # http://localhost:6007
npm run check            # TS 7.1 + lint + format + vitest
npm run typecheck:6      # verify with TS 6.0 compatibility compiler
npm run build            # production build + bundle budget check
npm run compiler-report  # inspect React Compiler 1.0 coverage
```

- **Project guide:** [`neobank/README.md`](./neobank/README.md)
- **End snapshot:** [`phase-16-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-16-end)

</details>

<details>
<summary><b>4. MUI Lab — Material UI 9 Comparison</b> (<code>mui-lab/</code> · Phase 14 · <code>:5176</code>)</summary>

NeoBank's account cards, sortable transactions table, and transfer dialog rebuilt with **Material UI 9** instead of Tailwind to compare component architecture, CSS-variable theming, and bundle footprint.

```bash
cd mui-lab
npm install
npm run dev    # http://localhost:5176
npm run check  # typecheck + prettier + vitest
npm run build
```

- **Project guide:** [`mui-lab/README.md`](./mui-lab/README.md)
- **Phase snapshot:** [`phase-14-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-14-end)

</details>

<details>
<summary><b>5. My-Ekart — Full-Stack Capstone</b> (<code>my-ekart/</code> · Phases 17–20 · Storefront <code>:3000</code> · Admin <code>:5177</code>/<code>:8081</code> · Backend <code>:8080</code>)</summary>

**Option A — Run the full Docker Compose stack (Storefront + Admin + Spring Boot + PostgreSQL 16):**

```bash
cd my-ekart
cp .env.example .env         # set DATABASE_PASSWORD, JWT_SECRET, SESSION_SECRET, PAYMENT_WEBHOOK_SECRET
docker compose up --build    # storefront :3000 · admin :8081 · backend :8080
```

**Option B — Run each app standalone (uses built-in mock REST contracts by default):**

```bash
# Storefront (Next.js 16.5) — http://localhost:3000
cd my-ekart/storefront
npm install && npm run setup && npm run dev

# Admin Back Office (Vite + RBAC + Sentry) — http://localhost:5177
cd my-ekart/admin
npm install && npm run dev

# End-to-End Tests (Playwright + axe) — starts storefront on :3100
cd my-ekart/e2e
npm install && npx playwright install chromium && npm test
```

**Demo Logins:**
- **Storefront:** `rohit@example.com` / `ekart-demo-2026`
- **Admin** (password `admin-demo-2026`): `admin@ekart.dev` (Admin), `meera@ekart.dev` (Catalogue Manager), `kabir@ekart.dev` (Catalogue Editor), `sana@ekart.dev` (Support)

- **Guides:** [`my-ekart/README.md`](./my-ekart/README.md) · [`storefront`](./my-ekart/storefront/README.md) · [`admin`](./my-ekart/admin/README.md) · [`e2e`](./my-ekart/e2e/README.md) · [`backend`](./my-ekart/backend/README.md)

</details>

---

## Interactive 20-Phase Explorer

Click any track below to browse deliverables, open the phase handoff notes, or jump directly to that phase's Git tag on GitHub.

<details>
<summary><b>Phases 01–07: PeopleDesk</b> — Foundations, Components, Hooks, Forms & Actions</summary>

| Phase | Focus & Deliverable | Notes | GitHub Tag |
| :---: | :--- | :---: | :---: |
| **01** | Project scaffold (Vite 8.4, React 19.3, TS 6.0, ESLint 10, Prettier, Tailwind 4) | [`phase-01.md`](./phase-notes/phase-01.md) | [`phase-01-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-01-end) |
| **02** | JSX, components & employee directory layout | [`phase-02.md`](./phase-notes/phase-02.md) | [`phase-02-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-02-end) |
| **03** | Reusable `Button`/`Badge`/`Card`, bulk selection & first Vitest/RTL tests | [`phase-03.md`](./phase-notes/phase-03.md) | [`phase-03-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-03-end) |
| **04** | Search, filters, sorting & loading/empty/error states | [`phase-04.md`](./phase-notes/phase-04.md) | [`phase-04-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-04-end) |
| **05** | Local CRUD state (add, edit, exit, delete employees) | [`phase-05.md`](./phase-notes/phase-05.md) | [`phase-05-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-05-end) |
| **06** | Hooks core: mock API, reducer store & custom hooks | [`phase-06.md`](./phase-notes/phase-06.md) | [`phase-06-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-06-end) |
| **07** | Zod schemas, React Hook Form editor, 4-step wizard & React 19 Actions | [`phase-07.md`](./phase-notes/phase-07.md) | [`phase-07-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-07-end) |

</details>

<details>
<summary><b>Phases 08–12: OpsConsole</b> — Composition, Routing, REST/Query, Resilience & Global State</summary>

| Phase | Focus & Deliverable | Notes | GitHub Tag |
| :---: | :--- | :---: | :---: |
| **08** | App shell, compound `Modal`/`Tabs`/`Dropdown`, theme & Storybook 11 | [`phase-08.md`](./phase-notes/phase-08.md) | [`phase-08-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-08-end) |
| **09** | React Router 8 data mode: auth, RBAC routes, loaders & actions | [`phase-09.md`](./phase-notes/phase-09.md) | [`phase-09-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-09-end) |
| **10** | OpenAPI types, Axios token refresh mutex, MSW & TanStack Query | [`phase-10.md`](./phase-notes/phase-10.md) | [`phase-10-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-10-end) |
| **11** | Suspense/error boundaries, deferred audit search, popovers & Strict Mode fixes | [`phase-11.md`](./phase-notes/phase-11.md) | [`phase-11-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-11-end) |
| **12** | Zustand cross-tab preferences/session + Redux Toolkit inbox & invite wizard | [`phase-12.md`](./phase-notes/phase-12.md) | [`phase-12-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-12-end) |

</details>

<details>
<summary><b>Phases 13–16: NeoBank & MUI Lab</b> — Type Safety, Design Tokens, Real-Time, Performance</summary>

| Phase | Focus & Deliverable | Notes | GitHub Tag |
| :---: | :--- | :---: | :---: |
| **13** | `Money` `bigint`, branded IDs, generic `DataTable`, TS 7.1 + 6.0 dual checks | [`phase-13.md`](./phase-notes/phase-13.md) | [`phase-13-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-13-end) |
| **14** | 3-tier tokens, dark mode, TanStack Table v9, Recharts, i18n & `mui-lab/` | [`phase-14.md`](./phase-notes/phase-14.md) | [`phase-14-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-14-end) |
| **15** | SSE live cache updates, KYC upload progress, PDF/CSV/Excel exports & WebSocket status | [`phase-15.md`](./phase-notes/phase-15.md) | [`phase-15-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-15-end) |
| **16** | 10k-row virtualized explorer, intent prefetching, React Compiler 1.0, Web Vitals & budgets | [`phase-16.md`](./phase-notes/phase-16.md) | [`phase-16-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-16-end) |

</details>

<details>
<summary><b>Phases 17–20: My-Ekart Capstone</b> — Next.js 16, Testing, Enterprise Arch, Spring Boot 4.2 & Release</summary>

| Phase | Focus & Deliverable | Notes | GitHub Tag |
| :---: | :--- | :---: | :---: |
| **17** | Next.js 16 storefront: PPR (`'use cache'`), streamed stock, Server Actions, JWE + DAL, SEO | [`phase-17.md`](./phase-notes/phase-17.md) | [`phase-17-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-17-end) |
| **18** | Vitest coverage floors, Server Action/DAL/proxy tests, Playwright E2E + axe & GitHub CI | [`phase-18.md`](./phase-notes/phase-18.md) | [`phase-18-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-18-end) |
| **19** | Feature modules, ESLint boundary rules, tiered CSP, Sentry & `my-ekart/admin/` RBAC | [`phase-19.md`](./phase-notes/phase-19.md) | [`phase-19-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-19-end) |
| **20** | Idempotent checkout, signed webhooks, Spring Boot 4.2 + Flyway + Postgres, Docker & GHCR CD | [`phase-20.md`](./phase-notes/phase-20.md) | [`phase-20-end`](https://github.com/rohitlavate97/react-enterprise-course/tree/phase-20-end) |

</details>

---

## My-Ekart Architecture

<details>
<summary><b>Expand system & simulated-checkout diagram</b> (Next.js BFF ↔ Spring Boot 4.2 ↔ PostgreSQL 16)</summary>

```mermaid
flowchart TB
    Browser["Browser"]
    Storefront["Storefront (:3000)<br/>Next.js 16 · PPR · JWE Session · Server Actions"]
    Admin["Admin Back Office (:8081 / :5177)<br/>Vite · React Router 8 · RBAC · Sentry"]
    Mock["In-Process Mock REST Contract<br/>(used when EKART_API_URL is unset)"]
    Backend["Spring Boot 4.2 Backend (:8080)<br/>JWT Security · Idempotency · /sim-pay"]
    DB[("PostgreSQL 16<br/>Flyway Migrations · Internal Network")]

    Browser -->|"Shop & Checkout"| Storefront
    Browser -->|"Staff RBAC UI"| Admin
    Browser -->|"Simulated Pay Form"| Backend
    Storefront -.->|"Default local mode"| Mock
    Storefront -->|"EKART_API_URL + Idempotency-Key"| Backend
    Admin -->|"JWT + Permissions"| Backend
    Backend -->|"Signed HMAC Webhook"| Backend
    Backend --> DB
```

</details>

---

## Time-Travel Between Phases

Every phase ends with a dedicated Git tag (`phase-01-end` through `phase-20-end`). Use these commands to inspect or run any milestone in isolation:

<details>
<summary><b>Commands to clone, inspect a phase tag, and return to <code>main</code></b></summary>

```bash
# Clone the full repository with all phase tags
git clone https://github.com/rohitlavate97/react-enterprise-course.git
cd react-enterprise-course

# List all 20 phase checkpoints
git tag -l "phase-*-end"

# Jump to the exact code state at the end of Phase 07 (PeopleDesk complete)
git checkout phase-07-end

# Jump to Phase 16 (NeoBank complete) or Phase 17 (initial Next.js storefront)
git checkout phase-16-end

# Return to the completed capstone on main
git checkout main
```

</details>

---

## CI/CD Quality Gates

Three GitHub Actions workflows verify every project automatically:

<details>
<summary><b>Workflow breakdown & course completion checklist</b></summary>

- [`projects.yml`](./.github/workflows/projects.yml) — Matrix build (`peopledesk`, `opsconsole`, `neobank`, `mui-lab`): `npm ci` → `npm run check` → `npm run build`
- [`my-ekart.yml`](./.github/workflows/my-ekart.yml) — Runs Storefront (`npm audit`, TS 7.1 + 6.0, feature-boundary lint, Vitest coverage floors), Admin (bundle budget + permission matrix tests), Backend (`mvn -B verify` with Testcontainers PostgreSQL), PR Dependency Review, and Playwright E2E + axe accessibility checks
- [`release.yml`](./.github/workflows/release.yml) — Triggered on `v*.*.*` tags: re-runs `my-ekart.yml`, builds and pushes multi-container images (`backend`, `storefront`, `admin`) to `ghcr.io` with SBOM + provenance, and runs approval-gated production deploy + health smoke tests

### Course Milestones
- [x] **Project 1 (`peopledesk/`):** Type-safe React 19 CRUD, reducer store, Zod + RHF wizard, Actions (`phase-01-end`–`phase-07-end`)
- [x] **Project 2 (`opsconsole/`):** Compound UI + Storybook 11, Router 8 loaders, Axios/MSW/Query, Zustand + RTK (`phase-08-end`–`phase-12-end`)
- [x] **Project 3 (`neobank/` & `mui-lab/`):** TS 7.1/6.0, MUI comparison, SSE/WebSocket/files, 10k virtualization, React Compiler (`phase-13-end`–`phase-16-end`)
- [x] **Project 4 (`my-ekart/`):** Next.js 16 PPR, Playwright + axe E2E, RBAC admin, Spring Boot 4.2 + PostgreSQL + Docker + GHCR CI/CD (`phase-17-end`–`phase-20-end`)

</details>
