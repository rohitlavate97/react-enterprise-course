# Handoff – Phase 01

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 01 delivered. Next: Phase 02 – JSX and Components.

REPO: react-enterprise-course/ (tag phase-01-end)
  peopledesk/ – Vite 8.4, React 19.3, TS ~6.0.3 (strict + noUncheckedIndexedAccess,
  noImplicitReturns, erasableSyntaxOnly, verbatimModuleSyntax), ESLint 10 flat config
  (strictTypeChecked + stylisticTypeChecked + react-hooks recommended-latest +
  react-refresh vite + prettier last; no-console off in src/dev/**), Prettier
  (single quotes, width 100), Tailwind 4.3 via @tailwindcss/vite with @theme brand tokens.
  Alias @ -> src (vite resolve.alias + tsconfig paths). define __APP_VERSION__.
  build.sourcemap 'hidden'. Scripts: dev, build, preview, typecheck, lint
  (--max-warnings=0), lint:fix, format, format:check, check.
  Files: src/main.tsx (validates config, renders App or StartupError in StrictMode),
  src/config/env.ts (loadConfig(env, version) -> frozen AppConfig {appName, environment:
  'development'|'uat'|'production', apiBaseUrl, version}; ConfigError; RawEnv),
  src/env.d.ts, src/app/App.tsx (EnvironmentBanner, header, WelcomePage, DevLab when
  import.meta.env.DEV, footer version), src/app/StartupError.tsx,
  src/shared/components/EnvironmentBanner.tsx (Record<Exclude<AppEnvironment,'production'>>),
  src/features/welcome/WelcomePage.tsx, src/dev/{DevLab,RenderLab,TickerLab}.tsx.
  Env files: .env.development, .env.production, .env.example (VITE_APP_NAME,
  VITE_APP_ENV, VITE_API_BASE_URL).

DECISIONS ADDED: Vite 8 template ships TS 7.1 + oxlint; course replaces with TS 6.0 +
ESLint (typed rules, hooks purity rules). Feature-based src from day one.
Conventional Commits. No tests yet (Vitest + RTL arrive in Phase 03; loadConfig is
designed to be tested by passing env objects).

CONCEPTS TAUGHT: trigger/render/commit, reconciliation rules, VDOM myths, Strict Mode,
purity, state colocation, SPA vs MPA, npm/semver/lockfile, Vite dev vs build,
env vars are public, quality gate.
```
