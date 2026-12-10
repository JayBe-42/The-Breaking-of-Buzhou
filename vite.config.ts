import { defineConfig } from 'vitest/config';

// Rapier is plain @dimforge/rapier3d: wasm-bindgen glue plus a separate .wasm, imported
// via ESM integration with top-level await. Vite 8 emits the .wasm as its own asset
// natively; no plugin needed. See ADR 0002 §1.
export default defineConfig({
  // The dep pre-bundler duplicates Rapier's glue module, so the WASM binds to one copy
  // and calls through the other fail. See CLAUDE.md "Known traps".
  optimizeDeps: {
    exclude: ['@dimforge/rapier3d'],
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
    // Rapier's entry uses extensionless relative imports Node's ESM loader rejects;
    // inlining runs it through Vite's resolver and WASM handling instead.
    server: { deps: { inline: ['@dimforge/rapier3d'] } },
  },
  environments: {
    // Rapier's package.json declares only `module`, which the server-side resolver
    // (used by Vitest) skips by default.
    ssr: { resolve: { mainFields: ['module'] } },
  },
});
