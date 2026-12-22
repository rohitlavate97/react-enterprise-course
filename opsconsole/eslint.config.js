// @ts-check
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import storybook from 'eslint-plugin-storybook';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  // Generated files: rebuilt by tools (npm run api:types, msw init), never edited by hand.
  globalIgnores([
    'dist',
    'coverage',
    'storybook-static',
    '!.storybook',
    'src/api/schema.d.ts',
    'public/mockServiceWorker.js',
  ]),

  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      // Type-aware rules: catch floating promises, unsafe `any`, etc.
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      // Rules of Hooks + React Compiler-aware rules
      reactHooks.configs.flat['recommended-latest'],
      // Keeps Fast Refresh (HMR) working: one component export per file
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Allow numbers in template literals: `Page ${page}`
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      // Prefer `import type` for type-only imports (pairs with verbatimModuleSyntax)
      '@typescript-eslint/consistent-type-imports': 'error',
      eqeqeq: ['error', 'always'],
      // React Router is designed around throwing responses from loaders,
      // actions and middleware (redirect() and data()). Allow exactly those
      // two types; everything else must still be an Error.
      '@typescript-eslint/only-throw-error': [
        'error',
        {
          allow: [
            { from: 'lib', name: 'Response' },
            { from: 'package', package: 'react-router', name: 'DataWithResponseInit' },
          ],
        },
      ],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },

  // Storybook's rules for *.stories.tsx (CSF format, play functions)
  storybook.configs['flat/recommended'],
  {
    // Story files export metadata and stories, not just components
    files: ['**/*.stories.tsx', '.storybook/**/*.{ts,tsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },

  {
    // Config files run in Node, not the browser
    files: ['*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['eslint.config.js'],
    extends: [tseslint.configs.disableTypeChecked],
  },

  // Must be last: turns off rules that conflict with Prettier formatting
  prettier,
]);
