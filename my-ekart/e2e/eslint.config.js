import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import playwright from 'eslint-plugin-playwright';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['node_modules', 'playwright-report', 'test-results', '.auth']),
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ['tests/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      // Page-object methods named expect…() contain the assertions.
      'playwright/expect-expect': ['error', { assertFunctionPatterns: ['expect[A-Z]\\w*$'] }],
      'playwright/no-networkidle': 'error',
      'playwright/no-wait-for-timeout': 'error',
    },
  },
  prettier,
]);
