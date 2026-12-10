# ADR 0002 — M0 toolchain and scaffold deviations

Date: 10/12/2026
Status: Accepted

## 1. Version policy
The version numbers in PLAN.md §3 were a snapshot from when it was written, not a
constraint. Take the current major of each dependency unless a checked
incompatibility forbids it.

| Package | Plan said | Using | Why |
|---|---|---|---|
| vite | 6.x | 8.4 | Current. Checked: Vitest 5.1 peer range is `vite ^6.4 \|\| ^7 \|\| ^8`; Vite 8 needs Node `>=22.12` (we use 26); tsx 4 satisfies its peer. Nothing blocks it. |
| typescript | 5.6+ | 6.0 | **The one held-back package.** TypeScript 7.x is out, but typescript-eslint 8.75's peer range is `typescript >=4.8.4 <6.1.0`, so type-aware linting (and with it the §5.2 guard's host config) would break. Revisit when typescript-eslint supports 7. |
| three | r17x | r187 | Current. |
| Rapier | `@dimforge/rapier3d-compat` 0.14+ | `@dimforge/rapier3d` 0.21 | Current version, and the plain package instead of compat. See §1a. |
| eslint / vitest / @playwright/test / tsx | — | 10 / 5.1 / 1.65 / 4 | Current. |

`package.json` `engines.node` is `>=22.12` to match Vite 8. CI uses the Node major in
`.nvmrc` (26).

r187 consequence: `PCFSoftShadowMap` has been removed from three.js (it now warns and
falls back), so the renderer uses `PCFShadowMap`.

## 1a. Rapier: plain `@dimforge/rapier3d`, not `-compat`
PLAN.md §3 names `@dimforge/rapier3d-compat`. With it, the M0 production bundle was
4.87 MB (1.80 MB gzipped), already over the §8.5 budget of ≤1.5 MB gzipped initial
JS+WASM before a single game asset existed. The compat build embeds its 3 MB WASM as
base64 inside the JS. Switched before M1, while only `src/sim/world.ts` and the config
touch Rapier.

| Build | JS (gzip) | WASM (gzip) | Total (gzip) |
|---|---|---|---|
| `rapier3d-compat` | 1,802 kB | embedded | 1,802 kB |
| `rapier3d` | 185 kB | 1,188 kB (separate asset) | 1,372 kB |

Measured in production preview: 180 kB + 1,149 kB transferred, 60 fps, no console output.
The budget now has ~130 kB of headroom, so M7 must still watch it.

What it took:
- **Production build: nothing.** The plain package is wasm-bindgen's bundler target
  (`import * as wasm from './x.wasm'`, ES module integration). Vite 8 supports this
  natively: it emits the `.wasm` as a hashed asset and instantiates it with top-level
  await, which the existing `es2022` build target already allows. No `vite-plugin-wasm`,
  no top-level-await plugin, no target change.
- **Runtime code: less.** WASM is ready when the module loads, so `RAPIER.init()` and
  the `initPhysics()` wrapper are gone; `main.ts` boots synchronously.
- **Dev server:** `optimizeDeps.exclude` is still required (renamed to the new package).
  Without it the dep pre-bundler duplicates the wasm-bindgen glue module, the WASM binds
  to one copy and every call through the other throws
  `Cannot set properties of undefined`. Verified by removing it.
- **Vitest: two settings,** both verified necessary by removing each in turn:
  - `environments.ssr.resolve.mainFields: ['module']`: the package declares only
    `module` (no `main`/`exports`), which the server-side resolver skips by default.
  - `test.server.deps.inline: ['@dimforge/rapier3d']`: the entry uses extensionless
    relative imports (`from "./exports"`) that Node's ESM loader rejects; inlining runs
    it through Vite's resolver and WASM handling.

Physics behaviour is unchanged: same engine version, and all `world.test.ts` cases
(rest height, upright, prev/current, bit-identical determinism) pass untouched apart
from dropping the `initPhysics()` call.

Watch for: Vitest's `inline` list must keep including Rapier, and anything else that
imports Rapier in Node (scripts, future tools) must go through Vite, not plain Node.

## 2. Playwright smoke runs on every push, not only on PRs
PLAN.md §12 puts Playwright on pull requests. This project is one developer pushing
straight to `main`, so a PR-only job would never run. The `e2e` job runs on push and
pull request, after the `check` job passes.

## 3. Additions outside the §4 tree
- `src/ui/debug.ts` — corner readout of fps and sim tick, to verify the M0 60 fps gate.
  M1 needs a debug overlay anyway and will extend this.
- `eslint/simGuard.js` — the §5.2 guard lives in its own module so
  `tests/unit/lintGuard.test.ts` can lint code samples against the exact rule
  `npm run lint` runs. The guard also bans `performance` and `requestAnimationFrame`
  in `src/sim`, which §5.4 implies.
- `scripts/browserArgs.ts` — headless WebGL (SwiftShader) flags shared by
  `playwright.config.ts` and `scripts/shot.ts`.
- `window.__BUZHOU__` — a read-only `{ frame, tick, fps }` hook set in `main.ts` so
  scripts can wait for N frames. Game code never reads it.
- `.claude/launch.json` — lets the Claude desktop Browser pane start the dev server
  (`dev`, port 5173) or serve the production build (`preview`, port 4173, after
  `npm run build`).

## 4. M0 interpretation
- **Capsule** — a Rapier dynamic body with locked rotations, dropped from 3 m onto the
  ground so the first second exercises physics and render interpolation. It is a
  stand-in; M1 replaces it with the `KinematicCharacterController`.
- **Camera** — §13 says "orbit-locked", the M0 brief says "fixed". At M0 these are the
  same thing: a fixed camera at the §7 rest offset (0, 2.5, 14) m from a look-at point
  0.8 m above the origin, FOV 45°. The spring-damper rig arrives with the controller.
- **Spiral-of-death guard** — when the 5-step cap is hit, the loop discards the whole
  steps it could not run (keeping only the fractional remainder), so alpha stays in
  [0, 1) and a slow device runs the game slower rather than stuttering through a
  backlog. §5.1's pseudocode leaves this unstated.
