# 不周山裂 — *The Breaking of Buzhou*

A 2.5D browser action platformer built with TypeScript, three.js and Rapier.
The design spec is [docs/PLAN.md](docs/PLAN.md); agent conventions are in
[CLAUDE.md](CLAUDE.md); decisions that change the plan are in
[docs/decisions/](docs/decisions/).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on <http://localhost:5173> |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run test` | Vitest unit tests (headless sim layer) |
| `npm run test:e2e` | Playwright smoke tests |
| `npm run lint` | ESLint, including the sim-layer import guard |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run shot -- --frames 120 --name m0` | Boot the game headless and write `tmp/shots/<name>.png` |

Playwright needs a browser once per machine: `npx playwright install chromium`.
