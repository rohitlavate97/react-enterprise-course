// @ts-check
import { readdirSync } from 'node:fs';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import importX from 'eslint-plugin-import-x';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/*
 * Architecture rules, the same as the storefront's (Phase 19):
 * app → features → shared, features talk through their index.ts only,
 * and only the HTTP client and the test setup may know about the mocks.
 */
const features = readdirSync('src/features');
const featureZones = features.map((name) => ({
  // Routes (src/app) and other features: only the entry files.
  target: [
    './src/app',
    ...features.filter((other) => other !== name).map((other) => `./src/features/${other}`),
  ],
  from: `./src/features/${name}`,
  except: ['./index.ts'],
  message: `Import the "${name}" feature through @/features/${name}.`,
}));

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    plugins: { 'import-x': importX },
    settings: { 'import-x/resolver-next': [createTypeScriptImportResolver()] },
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      eqeqeq: ['error', 'always'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'import-x/no-cycle': 'error',
      'import-x/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/shared',
              from: ['./src/features', './src/app'],
              message: 'shared/ must not depend on features or the app.',
            },
            {
              target: './src/features',
              from: './src/app',
              message: 'Features must not depend on the app shell or routes.',
            },
            {
              target: ['./src/features', './src/app', './src/shared/auth', './src/shared/ui'],
              from: './src/mocks',
              message: 'Only tests and the bootstrap may use the mock API.',
            },
            ...featureZones,
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.test.{ts,tsx}', 'src/test/**'],
    rules: { 'import-x/no-restricted-paths': 'off' },
  },
  { files: ['*.config.{js,ts}', 'scripts/**'], languageOptions: { globals: globals.node } },
  { files: ['eslint.config.js', 'scripts/**'], extends: [tseslint.configs.disableTypeChecked] },
  prettier,
]);
