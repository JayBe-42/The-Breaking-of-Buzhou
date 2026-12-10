# ADR 0001 — Project setup decisions

Date: 10/12/2026
Status: Accepted

## 1. TypeScript strict mode
**Yes.** On an agent-written codebase the type checker performs a large share
of the code review. Costs an hour of setup, saves considerably more.

## 2. Art route
**AI mesh generation, with a hard 6-hour timebox, falling back to CC0.**
Generate from orthographic character sheets rendered out of the 2D prototype.
If a usable rigged mesh is not in hand after 6 hours, switch to Quaternius or
Kenney CC0 humanoids and re-texture. Do not let this stall the project — see
PLAN.md section 15, R1.

## 3. Mobile support
**Best-effort, not a gate.** Touch controls and render scaling are built in
M8. If performance on a real device is unacceptable, ship desktop-only and
note the limitation. Mobile does not block M9.

## 4. 2D prototype
**Committed at `prototype/buzhou.html`.** Read-only design reference. Used to
A/B game feel during M1 and M2 tuning.

## 5. Hosting
**Public GitHub repository, deployed to Cloudflare Pages.** Static build, no
backend. Public from the outset — nothing in it is sensitive and it
simplifies CI and Pages setup.

## 6. Development surface
**Claude Code desktop app.** The Browser pane lets the agent see the running
game directly, which materially improves the feedback loop on all 3D and VFX
work. `scripts/shot.ts` is still built in M0, for CI and scripted regression
screenshots rather than as the agent primary way of seeing output.

## 7. Model allocation
Pro account. Opus for Plan mode on every milestone and for M1, M2 and M6.
Sonnet for high-volume mechanical execution: M0, M4, M8.
