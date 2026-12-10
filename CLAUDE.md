# Buzhou — agent working agreement

## What this is

A 2.5D browser action platformer: 不周山裂 / *The Breaking of Buzhou*.
Stack: TypeScript (strict) + three.js + Rapier + Vite.

Full design spec: `docs/PLAN.md`. Read the sections relevant to the current
task before starting work. Do not read the whole file every session.

Design reference: `prototype/buzhou.html` — the original 2D build. Open it to
check intended game feel. It is read-only; never edit it.

## Hard rules

1. **`src/sim/**` must never import `three`, `src/render/**`, `src/ui/**`, or
   reference `document` / `window`.** The simulation is headless and testable.
   Sim talks to render only through `core/events.ts`. This is enforced by an
   ESLint `no-restricted-imports` rule — do not weaken or disable that rule.

2. **No `Math.random()` or `Date.now()` in `src/sim/**`.** Use `core/rng.ts`
   (seeded PRNG) and the loop accumulator for time.

3. **All tunable numbers live in `src/data/balance.ts`.** No magic numbers in
   logic files. New constants go there with a comment stating the unit.

4. **Fixed timestep, 60 Hz, with render interpolation.** Never multiply
   movement by a variable frame delta inside sim code.

5. **1 unit = 1 metre.** Document units on every physical constant.

6. **Pool anything spawned repeatedly** — projectiles, particles, enemies,
   impact VFX. No per-frame allocation in the hot loop.

7. **Animation drives combat, not timers.** Hitboxes activate on animation
   timeline events, never `setTimeout` or frame counters.

8. **Australian English** in all comments, documentation and user-facing text.

9. **One milestone per session.** Stop at the acceptance criteria in
   `docs/PLAN.md` §13 and report. Do not continue into the next milestone.

## Before claiming any work is complete

Run all four and paste the output. Do not report success without it:

    npm run typecheck
    npm run lint
    npm run test
    npm run build

For any visual or VFX work, additionally run:

    npx tsx scripts/shot.ts

then `Read` the produced PNG. Do not assert that something "looks right"
without having looked at it.

## Working style

- Write the Vitest unit test before the sim logic it covers.
- Commit at every acceptance gate, not at the end of a session.
- When you deviate from `docs/PLAN.md`, write a short ADR in
  `docs/decisions/` stating what changed and why. Do not silently diverge.
- If a requirement in the plan turns out to be wrong or unworkable, say so
  and stop. Do not implement it badly.
- Prefer deleting code over adding flags to it.
- Keep functions short enough to read without scrolling.

## Known traps

- Rapier is WASM, via plain `@dimforge/rapier3d` (not `-compat`; see ADR 0002
  §1a). The `.wasm` loads by top-level await on import, so there is no
  `RAPIER.init()`. Vite needs `optimizeDeps: { exclude: ['@dimforge/rapier3d'] }`,
  and Vitest needs the `inline` and `mainFields` settings in `vite.config.ts`.
  Do not switch back to `-compat`: it embeds the WASM as base64 and blows the
  §8.5 bundle budget.
- `AnimationMixer` crossfades drop timeline events if `clip.optimize()` has
  been called on a clip carrying them. Skip optimize on combat clips.
- `InstancedMesh` requires `instanceMatrix.needsUpdate = true` after any write.
- iOS Safari requires a user gesture before the audio context will resume.
- Windows paths: use `path.posix` or forward slashes in any asset URL; Vite
  does not normalise backslashes.
- PowerShell 5.1 reads UTF-8 files as ANSI, garbling non-ASCII characters
  (§, ∈, —, Chinese text). Use the Edit tool for file changes rather than
  shell redirection. Where a shell write is unavoidable, pass
  `-Encoding utf8` explicitly, and never use PowerShell to edit a file
  containing Chinese characters.
