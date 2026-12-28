import { readdirSync } from 'node:fs';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

/*
 * Architecture rules (Phase 19). Layers: app → features → shared. A feature
 * is used by others only through its entry files: index.ts (client-safe)
 * and server.ts (server-only). Tests may reach inside their own feature.
 */
const features = readdirSync('src/features');
const featureZones = features.map((name) => ({
  // Routes (src/app) and other features: only the entry files.
  target: [
    './src/app',
    ...features.filter((other) => other !== name).map((other) => `./src/features/${other}`),
  ],
  from: `./src/features/${name}`,
  except: ['./index.ts', './server.ts'],
  message: `Import the "${name}" feature through @/features/${name} or @/features/${name}/server.`,
}));

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'import/no-cycle': 'error',
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/shared',
              from: ['./src/features', './src/app'],
              message: 'shared/ is the bottom layer: it must not depend on features or routes.',
            },
            {
              target: './src/features',
              from: './src/app',
              message: 'Features must not depend on routes; move the code into the feature.',
            },
            {
              // The simulated payment page (src/app/sim-pay) is the one route
              // that is part of the simulation itself.
              target: ['./src/features', './src/app/!(sim-pay)/**/*', './src/app/*.{ts,tsx}'],
              from: './src/mock',
              message: 'Only the API client may use the mock backend.',
            },
            ...featureZones,
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.test.{ts,tsx}'],
    rules: { 'import/no-restricted-paths': 'off' },
  },
  {
    files: ['scripts/**'],
    rules: { 'no-console': 'off' },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'coverage/**', 'next-env.d.ts']),
]);
