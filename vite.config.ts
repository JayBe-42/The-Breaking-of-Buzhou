import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Rapier ships WASM; Vite's dependency pre-bundler mangles it. See CLAUDE.md "Known traps".
  optimizeDeps: {
    exclude: ['@dimforge/rapier3d-compat'],
  },
  server: {
    port: 5173,
  },
  build: {
    target: 'es2022',
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
});
