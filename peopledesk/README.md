# PeopleDesk

Project 1 of the React Scratch-to-Enterprise course: an employee management system.

Status: **Phase 07 – complete** – directory with mock API, Zod-validated editor (React Hook Form), four-step onboarding wizard (field array, dependent field, file upload) and an invite form built with React 19 Actions.

## Requirements

- Node.js 22.12 or newer (the course uses Node 26 LTS; see `.nvmrc`)
- npm (bundled with Node)

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Script                 | What it does                                               |
| ---------------------- | ---------------------------------------------------------- |
| `npm run dev`          | Start the Vite dev server with hot module replacement      |
| `npm run build`        | Type-check, then create a production build in `dist/`      |
| `npm run preview`      | Serve the production build locally                         |
| `npm run typecheck`    | Run the TypeScript compiler without emitting files         |
| `npm run lint`         | Run ESLint; fails on any warning                           |
| `npm run lint:fix`     | Auto-fix lint problems where possible                      |
| `npm run format`       | Format every file with Prettier                            |
| `npm run format:check` | Check formatting without changing files                    |
| `npm run check`        | Type-check + lint + format check (run before every commit) |

## Configuration

Values come from `.env.development` / `.env.production`. To override locally, copy
`.env.example` to `.env.local` (git-ignored).

| Variable            | Allowed values                                |
| ------------------- | --------------------------------------------- |
| `VITE_APP_NAME`     | Any non-empty string                          |
| `VITE_APP_ENV`      | `development`, `uat`, `production`            |
| `VITE_API_BASE_URL` | `http(s)://…` URL or a path such as `/api/v1` |

Everything prefixed `VITE_` ends up in the browser bundle. Never put secrets in these files.

## Project structure

```
src/
├── app/          # App shell and start-up screens
├── config/       # Typed, validated environment configuration
├── dev/          # Development-only experiments (removed from production builds)
├── features/     # One folder per business feature
├── shared/       # Reusable components used by many features
├── env.d.ts      # Types for import.meta.env and build-time constants
├── index.css     # Tailwind entry point and design tokens
└── main.tsx      # Entry point: validates config, mounts React
```
