import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { simGuard } from './eslint/simGuard.js';

export default tseslint.config(
  {
    ignores: ['dist/**', 'tmp/**', 'prototype/**', 'playwright-report/**', 'test-results/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['**/*.js'],
    ...tseslint.configs.disableTypeChecked,
  },
  simGuard,
);
