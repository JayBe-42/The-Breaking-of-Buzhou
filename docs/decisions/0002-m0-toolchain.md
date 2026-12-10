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
| @dimforge/rapier3d-compat | 0.14+ | 0.21 | Current. |
| eslint / vitest / @playwright/test / tsx | — | 10 / 5.1 / 1.65 / 4 | Current. |

`package.json` `engines.node` is `>=22.12` to match Vite 8. CI uses the Node major in
`.nvmrc` (26).

r187 consequence: `PCFSoftShadowMap` has been removed from three.js (it now warns and
falls back), so the renderer uses `PCFShadowMap`.

Known risk, not addressed in M0: the M0 production bundle is 4.87 MB
(1.80 MB gzipped), already over the §8.5 budget of ≤1.5 MB gzipped initial JS+WASM.
Most of it is `rapier3d-compat`, which embeds its 3 MB WASM as base64 inside the JS.
The candidate fix is the non-compat `@dimforge/rapier3d` package, which loads a
separate `.wasm` file, plus checking gzip/brotli on Cloudflare Pages. It must be decided
before M7 measures the budget.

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
- `.claude/launch.json` — lets the Claude desktop Browser pane start the dev server.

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
