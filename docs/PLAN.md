# 不周山裂 — *The Breaking of Buzhou*
## Build plan: 2D prototype → 2.5D browser action game

**Author's brief:** James Bristow
**Date:** 10/12/2026
**Status:** Plan for execution. Not yet started.
**Prototype reference:** `buzhou.html` (single-file 2D canvas build, design-locked)

---

## 0. How to use this document

This file is written to be dropped into a repo root and worked through by Claude Code one milestone at a time.

**Do not** paste the whole thing as a single prompt. It is ~8,000 words and will crowd out working context.

Recommended usage:

1. `git init`, drop this file in as `docs/PLAN.md`.
2. Create `CLAUDE.md` at repo root from §14 (paste-ready).
3. Start each session with: *"Read docs/PLAN.md §§3–6 and CLAUDE.md. Then execute Milestone M1 per §13. Stop at the acceptance criteria and report."*
4. After M4, split §13 milestones into `docs/milestones/M5.md` etc. and reference individually.

Each milestone has **acceptance criteria**. Claude Code should stop and report at those, not run on into the next milestone.

---

## 1. Design status: what is locked

The 2D prototype is the **design reference**. These are locked and must not be redesigned during the 3D port:

| Element | Locked value |
|---|---|
| Characters | 三眼 Sān Yǎn (Erlang lineage, glaive, piercing qi bolt); 麟玉 Lín Yù (Qilin-blooded, jade maul, five-colour stone spread) |
| Core loop | Run right, melee-primary combat, qi blast secondary, tag-swap between the two |
| Resource | Shared heart pool (5), regenerating qi meter (100), tag refunds qi + grants i-frames |
| Setting | The broken pillar of Mount Buzhou; the sky-tear; five-coloured stone seal |
| Boss | 共工 Gonggong, two phases, arena lock, seal-the-rift victory |
| Enemy roster | yāoguài walker, jiāngshī hopper, guǐhuǒ wisp, spear guard |
| Signature visual | The rift — persistent in the skybox, visible for the whole level, closes on victory |

**Open to change in 3D:** level length and layout, encounter pacing, exact damage/speed numbers, number of enemy variants, whether a second level exists.

---

## 2. Scope decision: 2.5D, and why

### The decision

Gameplay is constrained to a **single plane at z = 0**. All models, environments, lighting, VFX and camera are fully 3D. The player cannot rotate the camera or move in depth.

### Why not free-roam 3D

Contra-style design depends on the player reading the entire threat field at a glance and committing to timed, irreversible movements. Free camera control breaks that in three specific ways:

1. **Telegraphs stop working.** An off-screen projectile is a design failure in 2.5D and an unavoidable condition in 3D. Every enemy attack would need a 3D telegraph system (decals, audio cones, screen-edge indicators).
2. **Melee becomes a targeting problem.** A 64 px forward arc becomes a lock-on/soft-target system with camera-relative input conversion. That is a combat system rewrite, not a port.
3. **Level authoring cost multiplies.** A 6.4 km linear strip becomes a navigable volume requiring navmesh, occlusion culling, and blocking volumes.

Honest estimate: 2.5D is **80–140 hours** of directed work. Free-roam 3D is **400+**, with the delta almost entirely in combat design and level authoring, not graphics.

### Deferred, not excluded

Three-lane depth movement (z = −2 / 0 / +2, lane-shift on input at marked junctions) is a credible mid-project extension. It is scoped as a **post-M6 stretch** in §13 and the architecture in §5 does not preclude it. Do not build it before M6.

---

## 3. Technology stack

### Recommended

| Layer | Choice | Version target |
|---|---|---|
| Language | TypeScript (strict) | 5.6+ |
| Build | Vite | 6.x |
| Renderer | three.js | r17x |
| Physics / collision | `@dimforge/rapier3d-compat` | 0.14+ |
| Character movement | Rapier `KinematicCharacterController` | — |
| Animation | three.js `AnimationMixer` + custom state machine | — |
| Audio | Howler.js | 2.2+ |
| UI / HUD | DOM overlay (HTML + CSS), not in-canvas | — |
| Unit tests | Vitest | — |
| Smoke / visual tests | Playwright | — |
| Hosting | Cloudflare Pages (or GitHub Pages) | static |

### Rationale

**three.js over Babylon.js.** Babylon ships more batteries (built-in GUI, inspector, physics plugins) and would mean less code. three.js wins on one axis that matters more here: it has by a wide margin the largest body of public code, so LLM-generated three.js is materially more likely to be correct first time. On a project where an agent writes most of the code, generation accuracy beats feature completeness.

**Rapier over cannon-es / Ammo.** Rapier is Rust→WASM, deterministic, actively maintained, and ships a purpose-built `KinematicCharacterController` with slope/step/snap handling. That controller is exactly the right primitive for a platformer and removes the single most common source of jank (rolling your own capsule-vs-world sweep).

**Not Godot 4 web export.** Viable engine, poor fit for this workflow: the editor is GUI-driven so Claude Code cannot operate it, web export bundles are 20–40 MB, and `SharedArrayBuffer` requires COOP/COEP headers that complicate hosting and break on some mobile browsers.

**Not Unity WebGL.** Same GUI problem, worse bundle size, poor mobile WebGL performance.

**DOM UI over in-canvas UI.** HUD text, menus and settings in DOM gives free accessibility, free text rendering, free responsive layout, and is trivially testable with Playwright selectors. Only the game viewport is canvas.

### Rejected with reasons

| Option | Rejected because |
|---|---|
| React Three Fiber | React's reconciler fights a fixed-timestep game loop; adds a dependency layer for no gain in a non-React project |
| PlayCanvas | Editor-centric; engine-only mode loses the main advantage |
| ECS library (bitECS/miniplex) | Entity count (<50 active) does not justify the indirection; plain classes are more legible to both you and the agent |
| WebGPU renderer | Still gated behind flags on parts of Safari/Firefox; revisit post-ship |

---

## 4. Repository structure

```
buzhou/
├── CLAUDE.md                    # agent conventions — see §14
├── README.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── playwright.config.ts
├── docs/
│   ├── PLAN.md                  # this file
│   ├── milestones/              # split from §13 after M4
│   └── decisions/               # ADRs, one file per reversal of this plan
├── public/
│   └── assets/
│       ├── models/              # .glb only
│       ├── textures/            # .ktx2 preferred, .webp fallback
│       └── audio/               # .webm (opus) + .m4a fallback
├── src/
│   ├── main.ts                  # bootstrap only
│   ├── core/
│   │   ├── loop.ts              # fixed-timestep accumulator
│   │   ├── time.ts
│   │   ├── input.ts             # keyboard, gamepad, touch → unified ActionState
│   │   ├── events.ts            # typed pub/sub
│   │   ├── pool.ts              # object pooling
│   │   └── rng.ts               # seeded PRNG (no Math.random in sim)
│   ├── sim/                     # ⚠ MUST NOT import three.js — see §5.2
│   │   ├── world.ts
│   │   ├── character.ts
│   │   ├── charStates.ts        # movement FSM
│   │   ├── combat.ts            # hitbox resolution, hit-stop
│   │   ├── qi.ts                # resource economy
│   │   ├── damage.ts            # damage calc, i-frames, knockback
│   │   ├── enemies/
│   │   │   ├── base.ts
│   │   │   ├── walker.ts
│   │   │   ├── hopper.ts
│   │   │   ├── wisp.ts
│   │   │   └── spearGuard.ts
│   │   └── boss/gonggong.ts
│   ├── render/
│   │   ├── scene.ts
│   │   ├── camera.ts            # spring-damper rig
│   │   ├── models.ts            # glTF loading + caching
│   │   ├── animator.ts          # clip blending, animation events
│   │   ├── lighting.ts
│   │   ├── post.ts              # bloom + grade + vignette
│   │   └── vfx/
│   │       ├── rift.ts          # signature shader
│   │       ├── qiBolt.ts
│   │       ├── stoneShard.ts
│   │       └── impacts.ts
│   ├── level/
│   │   ├── buzhou.ts            # level assembly from data
│   │   ├── kit.ts               # modular environment pieces
│   │   ├── collision.ts         # Rapier collider construction
│   │   └── spawn.ts             # trigger-volume spawner
│   ├── ui/
│   │   ├── hud.ts
│   │   ├── menu.ts
│   │   ├── characterSelect.ts
│   │   └── settings.ts
│   ├── audio/
│   │   ├── bus.ts
│   │   └── cues.ts
│   └── data/
│       ├── characters.ts        # typed balance data
│       ├── enemies.ts
│       ├── balance.ts           # ALL tunable numbers, single file
│       └── levelBuzhou.ts       # layout data
└── tests/
    ├── unit/                    # Vitest — sim layer only
    └── e2e/                     # Playwright — smoke + screenshots
```

---

## 5. Architecture

### 5.1 Game loop

Fixed-timestep simulation with render interpolation. Non-negotiable — variable-dt physics in a platformer produces jump heights that vary with framerate.

```
SIM_HZ   = 60        // 16.667 ms
MAX_STEPS = 5        // spiral-of-death guard

accumulator += min(frameDelta, 0.25)
while accumulator >= SIM_DT && steps < MAX_STEPS:
    sim.step(SIM_DT)
    accumulator -= SIM_DT
    steps++
alpha = accumulator / SIM_DT
render.draw(alpha)   // lerp transforms between prev and current sim state
```

Every sim entity keeps `prevPos`/`prevRot` for interpolation. Render reads, never writes, sim state.

### 5.2 The layering invariant

> **`src/sim/**` must never import `three`, `src/render/**`, `src/ui/**`, or touch `document`/`window`.**

This is the most important rule in the project. It gives you:

- A headless, deterministic simulation that Vitest can run at 1000× speed
- The ability to unit-test "does a 5-damage maul strike kill a 4 HP walker" without a browser
- A clean seam if you ever want server-authoritative multiplayer

Enforce it mechanically with an ESLint `no-restricted-imports` rule scoped to `src/sim/**`. Claude Code will otherwise violate it within three sessions.

Communication sim → render is via the typed event bus (`core/events.ts`), e.g. `emit('hit', {entityId, point, normal, damage, element})`. Render subscribes and spawns VFX. Render never queries sim directly except to read interpolated transforms.

### 5.3 System update order

Fixed, documented, and not to be reordered casually:

```
1.  input.sample()          → ActionState snapshot
2.  character.update()      → intent → velocity
3.  physics.step()          → Rapier world, kinematic sweeps
4.  combat.resolve()        → active hitboxes vs hurtboxes
5.  damage.apply()          → HP, i-frames, knockback, death
6.  enemies.update()        → FSM AI (reads post-damage state)
7.  boss.update()
8.  projectiles.update()
9.  spawn.update()          → trigger volumes
10. qi.update()             → regen
11. world.cull()            → despawn out-of-range, return to pool
```

### 5.4 Determinism rules

- No `Math.random()` in `src/sim`. Use `core/rng.ts` seeded PRNG.
- No `Date.now()` in `src/sim`. Time comes from the accumulator.
- All floating-point tunables live in `src/data/balance.ts`, nowhere else.

---

## 6. Gameplay specification

### 6.1 World scale

1 unit = 1 metre. Character height 1.8 m. Collider: capsule, radius 0.35 m, half-height 0.55 m (total 1.8 m).

### 6.2 Movement

Gravity is deliberately exaggerated. Real gravity feels floaty in a platformer.

| Parameter | Sān Yǎn | Lín Yù | Unit |
|---|---|---|---|
| Run speed | 6.5 | 7.3 | m/s |
| Ground accel | 60 | 70 | m/s² |
| Ground friction | 55 | 50 | m/s² |
| Air control | 0.55 | 0.60 | × ground accel |
| Gravity | −25 | −25 | m/s² |
| Jump apex height | 2.4 | 2.7 | m |
| Jump initial velocity | 10.95 | 11.62 | m/s (= √(2·g·h)) |
| Terminal velocity | −28 | −28 | m/s |
| Coyote time | 100 | 100 | ms |
| Jump buffer | 120 | 120 | ms |
| Variable jump cut | ×0.45 on release before apex | | |

**Coyote time and jump buffering are mandatory, not polish.** Without them the game feels broken and no amount of later tuning fixes it. Implement in M1.

### 6.3 Combat

**Melee** — hitboxes are swept OBBs driven by **animation events**, not timers. The animator emits `hitboxOn`/`hitboxOff` at authored normalised clip times. This keeps hits visually synchronised when animations are replaced.

| Parameter | Sān Yǎn (glaive) | Lín Yù (maul) |
|---|---|---|
| Reach | 2.6 m | 1.8 m |
| Hitbox dims (w×h×d) | 2.6 × 1.6 × 0.9 m | 1.8 × 2.0 × 1.1 m |
| Damage | 3 | 5 |
| Active frames | 150 ms | 180 ms |
| Recovery | 220 ms | 300 ms |
| Knockback on target | 1.5 m/s | 5.0 m/s |
| Combo | 3-hit chain, 300 ms window | 2-hit chain, 420 ms window |

Combo chaining is new in 3D — the 2D prototype had single strikes. Justification: 3D melee animation reads as sluggish without a chain. Final hit of each chain gets +50% damage and increased knockback.

**Hit-stop:** on any connect, freeze both attacker and target animation for `70 ms` (light) / `110 ms` (combo finisher). Camera adds a 0.08 m impulse along the hit normal. This is the single highest-value piece of game feel per line of code — do not skip it.

**Qi blast**

| | Sān Yǎn | Lín Yù |
|---|---|---|
| Form | Single piercing bolt (raycast + beam VFX) | 3 projectiles, 11° total spread |
| Cost | 22 qi | 18 qi |
| Damage | 2 per target, pierces all | 2 each |
| Cooldown | 270 ms | 330 ms |
| Range | 30 m | 18 m, projectile 14 m/s |
| Aim | Forward, or +60° on ↑ held | Same |

Qi regenerates at **20/s** after a **600 ms** delay from last spend. Max 100.

**Tag swap** — press tag: the active character exits, the partner enters at the same position.

- Cooldown 1.2 s
- Grants 0.7 s invulnerability
- Refunds 24 qi
- 160 ms animated transition (exit → flash → enter); player is invulnerable and uncontrollable during it
- Shared heart pool (5), shared qi pool

### 6.4 Enemies

All enemies use a simple FSM: `idle → alert → attack → recover → (stagger) → dead`. Pooled, max 24 active.

| Type | HP | Behaviour | Contact dmg |
|---|---|---|---|
| 妖怪 yāoguài walker | 4 | Patrols a 12 m beat; charges when player within 8 m | 1 |
| 僵尸 jiāngshī hopper | 6 | Stationary; hops 3.5 m toward player every ~0.8 s; cannot turn mid-air | 1 |
| 鬼火 guǐhuǒ wisp | 3 | Floats, sine-bobs, drifts toward player; fires a slow homing orb every 1.6 s | 1 |
| Spear guard | 8 | Holds position; thrust attack with 400 ms wind-up telegraph at ≤5 m | 2 |

Every attack needs a **readable wind-up of ≥300 ms** with a distinct pose and an audio cue. This is the 2.5D substitute for the 2D game's at-a-glance readability.

### 6.5 Boss — 共工 Gonggong

Serpent-bodied water deity. 110 HP. Arena-locked (camera and player bounded to a 40 m section).

**Phase 1 (100%–55% HP)**
- Idle drift, ±6 m lateral
- *Water lance*: 5-projectile fan aimed at player, 1.6 s cadence
- *Coil slam*: telegraphed 900 ms, AoE ground shockwave, 2 damage, jump to avoid

**Phase 2 (<55% HP)**
- Transition: 2 s invulnerable roar, screen shake, lighting shifts to cinnabar
- Lance fan → 7 projectiles, 1.0 s cadence
- *Geysers*: 3 columns erupt from the floor at telegraphed decal positions, 1.4 s warning
- Summons one wisp every 4 s, capped at 3 alive
- Coil slam gains a second shockwave ring

**Death:** 2 s collapse, then the rift-sealing sequence — five coloured stones fly into the tear and close it. Lighting shifts from violet to warm gold over 3 s. This is the payoff shot; budget real time for it.

---

## 7. Camera

Perspective, FOV 45°. Rig is a spring-damper following a *lead target*, not the player directly.

```
leadTarget = playerPos + vec3(playerFacing * 2.5, 0.8, 0)
cameraGoal = leadTarget + vec3(0, 2.5, 14)
camera.pos = springDamp(camera.pos, cameraGoal, stiffness=8.0, damping=0.85)
```

- **Dead zone:** ±1.2 m horizontal, ±0.6 m vertical — camera does not react to micro-movement
- **Look-ahead:** 2.5 m in facing direction, eased over 400 ms on turn
- **Vertical:** follows at 60% of player's y-delta so tall jumps don't swing the camera
- **Boss arena:** lerp to z=20, FOV 50 over 1.5 s on arena entry
- **Shake:** trauma-based (Shake = trauma², decays at 1.5/s) rather than raw magnitude — avoids jittery low-intensity shake

**Do not** let the camera roll or tilt. The horizon staying level is what keeps 2.5D readable.

---

## 8. Art pipeline

This is the highest-risk area of the project. Read §15 R1 before starting.

### 8.1 Strategy: greybox first

**M0–M4 use primitive geometry only** (boxes, capsules, cylinders with flat colours). The entire game must be playable and tuned in greybox before a single model is imported. This is not a shortcut — it is the only way to avoid tuning gameplay around placeholder art and then having it break.

### 8.2 Character models

Route, in order of preference:

1. **AI mesh generation** (Meshy, Tripo, or similar): generate from front/side orthographic character sheets rendered out of the 2D prototype's sprite code. Output as .glb, T-pose.
2. **Mixamo auto-rig** the resulting mesh → humanoid skeleton.
3. **Mixamo animation library** for locomotion (idle, run, jump cycle, land, hurt, death).
4. **Combat clips** will need retargeting from Mixamo's sword/mace sets, then manual timing adjustment in Blender to match the frame data in §6.3.

Required clip list per character (12):
`idle, run, jump_rise, jump_fall, land, strike_1, strike_2, strike_3, blast, hurt, death, tag_in, tag_out`

(Lín Yù has no `strike_3` — 2-hit chain.)

**Budget:** ≤15,000 triangles per character. Single 2048² albedo + ORM texture atlas. One material.

### 8.3 Environment

Modular kit, instanced. Hand-authored or sourced from a CC0 library (Kenney, Quaternius) and re-textured.

Kit pieces needed:
- Pillar segment (3 variants, 8 m sections)
- Broken pillar segment (2 variants)
- Platform slab (4 m, 6 m, 8 m)
- Stair run
- Temple arch / gate
- Rubble cluster (3 variants)
- Shrine pedestal (checkpoint marker)
- Boss arena floor + boundary pillars

**Use `InstancedMesh`** for everything repeated. Target: whole level under 120 draw calls.

### 8.4 The rift (signature element)

Custom shader on an inverted sphere skydome:
- Base: deep violet-to-indigo gradient
- Tear: a vertical mask driven by two layers of scrolling simplex noise, emissive white-gold core
- Pulse: `sin(time * 0.6)` on emissive intensity, amplitude 0.25
- Fed into the bloom pass
- `sealProgress` uniform (0→1) drives the closing sequence on boss death

This is the one place to spend shader effort. Everything else can be standard PBR.

### 8.5 Performance budget

| Metric | Target |
|---|---|
| Frame time | 16.6 ms (60 fps) on integrated GPU, 1080p |
| Mobile | 33 ms (30 fps) at 0.75× render scale |
| Draw calls | ≤150 |
| Triangles on screen | ≤300,000 |
| Texture memory | ≤96 MB |
| Initial bundle (JS+WASM) | ≤1.5 MB gzipped |
| Total asset download | ≤25 MB |
| Time to interactive | ≤5 s on 20 Mbps |

Lighting: **one** directional light with cascaded shadow maps (2 cascades, 1024²), one hemisphere light for ambient, baked emissive for the rift. No dynamic point lights except on qi projectiles (and cap those at 4).

Post-processing: bloom + colour grade + vignette only. Three passes maximum. Disable bloom on mobile.

---

## 9. Audio

Howler.js. All cues defined in `src/audio/cues.ts` as a single typed registry.

| Category | Cues |
|---|---|
| Player | footstep ×4, jump, land_soft, land_hard, strike_1/2/3 (per character), blast, tag_swap, hurt, death |
| Impact | hit_flesh, hit_stone, hit_block, kill |
| Enemy | walker_alert, hopper_hop, wisp_fire, guard_windup, guard_thrust |
| Boss | roar, lance_fire, slam_windup, slam_impact, geyser, phase_shift, death |
| Ambient | wind_loop, rift_hum_loop (volume ∝ proximity to rift) |
| Music | menu, level (looping, 2 layers), boss, victory |
| UI | select, confirm, back, heart_lost |

Format: `.webm` (Opus) primary, `.m4a` (AAC) fallback for Safari. Mono for SFX, stereo for music.

Pan SFX horizontally based on `(sourceX − cameraX) / 20`, clamped ±1. Full 3D spatialisation is unnecessary on a fixed plane.

**Licensing:** use CC0 sources (freesound CC0 filter, Kenney audio packs) or commission. Record the licence of every asset in `public/assets/CREDITS.md` as you add it. Do this from day one — retrofitting provenance is miserable.

---

## 10. Level: 不周山裂

### 10.1 Macro layout

Total length ~640 m (10× the 2D prototype's 6,400 px at 1 px ≈ 0.1 m, scaled for 3D pacing).

| Zone | Range | Content |
|---|---|---|
| A — Temple approach | 0–110 m | Tutorial-by-design. Walkers only, no pits. Teaches move/jump/strike. |
| B — First breach | 110–200 m | Introduces hoppers + first pit crossing. Wisps appear at 160 m. |
| C — The stair | 200–330 m | Vertical ascent on broken stairs. Spear guards introduced. Two pits. |
| D — Pillar face | 330–460 m | Highest platforming density. All four enemy types mixed. Three pits. |
| E — The approach | 460–560 m | Pressure corridor. Heavy encounters, narrow footing, no checkpoint until the end. |
| F — Rift arena | 560–640 m | Camera-locked. Gonggong. |

### 10.2 Checkpoints

Shrine pedestals at 0, 110, 200, 330, 460, 560 m. Touching one restores 1 heart (max 5) and sets respawn. Death returns to the last shrine with hearts reset to 3 (not 5 — keeps stakes).

This is a change from the 2D prototype, which had no checkpoints. Justified: a 640 m level is too long to restart from scratch.

### 10.3 Pacing rule

Encounter → traversal → encounter, with no more than 25 s between beats and no more than 12 s of pure platforming without a threat. Author beats in `src/data/levelBuzhou.ts` as a list of `{ x, type, params }`, not as hand-placed objects in code.

### 10.4 Data format

```ts
interface LevelData {
  length: number;
  geometry: KitPlacement[];      // { piece, pos, rot, scale }
  colliders: ColliderDef[];      // derived from geometry where possible
  pits: { x0: number; x1: number }[];
  checkpoints: number[];
  spawns: SpawnTrigger[];        // { triggerX, enemies: EnemySpawn[] }
  bossTrigger: number;
}
```

Keep this as a TS module, not JSON — you get type checking on level data for free.

---

## 11. UI

DOM overlay, CSS Grid, pointer-events: none except on interactive elements.

**HUD:** hearts (5 SVG icons), qi bar, active character chip (han character + name + tag cooldown), level progress bar, boss health bar (appears on arena entry only).

**Screens:** title, character select, pause, settings, death, victory.

**Settings:** master/music/SFX volume, render scale (0.5–1.0), bloom on/off, screen shake intensity (0–100%), reduced motion toggle, key rebinding.

Respect `prefers-reduced-motion`: halve screen shake, remove camera lead easing, disable bloom pulse.

**Mobile:** on-screen controls — left thumb virtual stick, right thumb buttons (jump / strike / qi / tag). Auto-detect via `pointer: coarse`. Render scale defaults to 0.7 on mobile.

---

## 12. Build, test and deploy

```bash
npm run dev          # vite dev server
npm run build        # production build to dist/
npm run preview
npm run test         # vitest, sim layer
npm run test:e2e     # playwright smoke + screenshots
npm run lint         # eslint, includes the sim-layer import guard
npm run typecheck    # tsc --noEmit
```

**CI (GitHub Actions):** on push — typecheck, lint, unit tests, build. On PR — add Playwright smoke.

**Deploy:** Cloudflare Pages, build command `npm run build`, output `dist/`. Static, no server.

### Giving Claude Code eyes

Claude Code cannot see the rendered game. Fix this early — it is worth the setup cost:

Create `scripts/shot.ts` — a Playwright script that boots the dev server, loads the game, optionally runs a scripted input sequence, waits N frames, and writes a PNG to `tmp/shots/`. Claude Code can then run it and `Read` the PNG to verify its own visual work.

Build this in **M0**. Without it, every art and VFX task becomes a blind guess with you as the feedback loop.

---

## 13. Milestones

Each has acceptance criteria. Claude Code stops and reports at each.

### M0 — Scaffold *(~6 h)*
Vite + TS strict + three.js + Rapier boot. Fixed-timestep loop with interpolation. Grey ground plane, a capsule, an orbit-locked camera. ESLint sim-import guard. Vitest + Playwright configured. `scripts/shot.ts` working. CI green.

**Accept:** `npm run dev` shows a capsule on a plane at a stable 60 fps; `npm run test`, `lint`, `typecheck` and `shot.ts` all pass; a screenshot PNG is produced.

### M1 — Character controller *(~12 h)*
Rapier `KinematicCharacterController`. Full movement per §6.2 including coyote time, jump buffering, variable jump height, air control, slope handling, step-up. Debug overlay showing velocity, grounded state, state machine state.

**Accept:** movement feels correct across a greybox test course with gaps of 2/4/6 m and steps of 0.3/0.6 m. Jump apex measured at 2.4 m ±0.05. Framerate-independent: identical jump arc at 30 and 144 fps.

### M2 — Combat core *(~14 h)*
Melee hitbox sweeps driven by timeline events, combo chains, qi blasts (both forms), damage application, i-frames, knockback, hit-stop, camera impulse. A static damage-dummy with a HP readout. Tag swap.

**Accept:** Vitest covers damage calc, qi economy, combo window, i-frame timing — all headless, no browser. Hit-stop and knockback visibly land. Both characters playable and distinct.

### M3 — Enemies *(~14 h)*
All four types per §6.4 with FSM AI, telegraphed attacks, pooling, a trigger-volume spawner. Stagger and death handling.

**Accept:** 24 simultaneous enemies at stable 60 fps. Every attack has a ≥300 ms readable wind-up. Enemies do not fall through floors, get stuck on geometry, or stack inside each other.

### M4 — Level greybox *(~16 h)*
Full 640 m Buzhou layout in primitives per §10. All pits, checkpoints, encounter beats, boss trigger. Level data in `levelBuzhou.ts`.

**Accept:** a full run start to boss trigger is completable, takes 7–11 minutes, and has no traversal dead-ends or unintended skips. Pacing rule in §10.3 satisfied. **This is the "is the game good?" gate — do not proceed to art until the greybox is fun.**

### M5 — Characters and animation *(~18 h)*
Real character models, rigged, with the 12-clip set. Animation state machine with crossfade blending. Timeline events wired to the combat hitboxes from M2. Tag transition animated.

**Accept:** no visible pops or T-pose frames across any transition. Hitboxes still land on the same frames as greybox. Combat timing unchanged from M2 tuning.

### M6 — Boss *(~14 h)*
Gonggong, both phases, all attacks per §6.5, arena lock, camera transition, phase-shift sequence, death and rift-seal sequence.

**Accept:** a first-time player beats it in 3–6 attempts. Every attack is dodgeable with correct play. Phase shift reads clearly. The seal sequence lands as a payoff.

> **Stretch gate.** After M6, reassess three-lane depth movement (§2). If the greybox was fun and schedule allows, it is a ~10 h addition. If anything is behind, drop it permanently.

### M7 — Art pass *(~20 h)*
Environment kit, instancing, materials, lighting, shadows, the rift shader, all VFX (qi bolt, stone shards, impacts, blood/ichor, dust), post-processing chain.

**Accept:** performance budget in §8.5 met and verified on an integrated GPU. The rift reads as the dominant visual motif from every point in the level.

### M8 — Audio, UI, polish *(~16 h)*
Full cue set, music layers, HUD, all screens, settings with persistence, mobile controls, `prefers-reduced-motion`, difficulty pass.

**Accept:** playable start to finish on desktop Chrome/Firefox/Safari and on iOS Safari + Android Chrome. Settings persist. No console errors. Lighthouse performance ≥85.

### M9 — Ship *(~4 h)*
Deploy, `CREDITS.md` complete, README with controls, playtest with 3+ people, fix only what they stumble on.

**Total: 134 h** against the 80–140 h estimate in §2. Art pipeline (M5, M7) carries the variance.

---

## 14. `CLAUDE.md` — paste this at repo root

```markdown
# Buzhou — agent working agreement

## What this is
A 2.5D browser action platformer. three.js + Rapier + TypeScript + Vite.
Full design spec: `docs/PLAN.md`. Read the relevant sections before starting work.

## Hard rules

1. **`src/sim/**` must never import `three`, `src/render/**`, `src/ui/**`, or
   reference `document`/`window`.** The simulation is headless and testable.
   Sim talks to render only through `core/events.ts`.
2. **No `Math.random()` or `Date.now()` in `src/sim/**`.** Use `core/rng.ts`
   and the loop's accumulator.
3. **All tunable numbers live in `src/data/balance.ts`.** No magic numbers in
   logic files. If you need a new constant, add it there with a comment stating
   its unit.
4. **Fixed timestep, 60 Hz, with render interpolation.** Never multiply
   movement by a variable delta in sim code.
5. **1 unit = 1 metre.** Document units on every physical constant.
6. **Object pooling for anything spawned repeatedly** — projectiles, particles,
   enemies, impact VFX. No per-frame allocation in the hot loop.
7. **Animation drives combat, not timers.** Hitboxes activate on timeline
   events, not `setTimeout`.
8. Australian English in all comments, docs and user-facing text.

## Before claiming work is done

Run and confirm all four pass. Do not report success without the output:
```

npm run typecheck && npm run lint && npm run test && npm run build

```
For visual work, additionally run `npx tsx scripts/shot.ts` and read the
produced PNG. Do not assert that something "looks right" without having
looked at it.

## Working style

- One milestone per session. Stop at the acceptance criteria in PLAN.md §13
  and report; do not roll on into the next milestone.
- Write the Vitest unit test before the sim logic it covers.
- When you deviate from PLAN.md, write a short ADR in `docs/decisions/`
  stating what changed and why. Do not silently diverge.
- If a requirement in PLAN.md turns out to be wrong, say so rather than
  implementing it badly.
- Prefer deleting code over adding flags to it.

## Known traps

- Rapier is WASM. Vite needs `optimizeDeps.exclude: ['@dimforge/rapier3d-compat']`
  and an `await RAPIER.init()` before any physics call.
- `AnimationMixer` crossfades need `clip.optimize()` skipped on clips with
  timeline events, or events get dropped.
- `InstancedMesh` needs `instanceMatrix.needsUpdate = true` after any write.
- iOS Safari requires a user gesture before audio context resume.
```

---

## 15. Risk register

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| **R1** | **Art pipeline stalls the project.** AI mesh generation produces unusable topology; Mixamo retarget fails on non-standard proportions. | High | High | M0–M4 are greybox-only — the game is provably fun before any art exists. If generation fails, fall back to Quaternius/Kenney CC0 humanoids re-textured. Budget a hard 6 h timebox on character model generation before switching routes. |
| **R2** | Combat animation timing drifts from greybox tuning during M5 | Med-High | Med | Timeline events, not timers (§6.3). Vitest asserts hitbox-active frame counts; M5 acceptance explicitly re-checks M2 tuning. |
| **R3** | Performance misses budget on integrated GPU | Med | Med | Budget defined up front (§8.5), measured at every milestone not just M7. Render-scale setting gives a user-facing escape valve. |
| **R4** | Rapier WASM bundling issues with Vite | Low-Med | Low | Known, documented in CLAUDE.md. Resolve in M0 or switch to `rapier3d-compat` asm.js build. |
| **R5** | **Scope creep toward free-roam 3D** | High | High | §2 is the contract. Any proposal to free the camera requires an ADR and a re-estimate, not a commit. |
| **R6** | PLAN.md too large for agent context, causing drift | Med | Med | Reference by section, not whole-file. Split §13 into per-milestone files after M4. CLAUDE.md is the always-loaded subset. |
| **R7** | Asset licensing unclear if ever distributed | Med | Med | `CREDITS.md` maintained from the first asset. CC0 only unless you deliberately buy a licence. AI-generated mesh terms vary by vendor — read them before committing to a tool. |
| **R8** | Available time. ~134 h against full-time work, parenting and a freelance practice | High | Med | Milestones are independently shippable. M4 greybox is already a playable game. There is no milestone where stopping leaves nothing. |
| **R9** | Mobile browser performance unacceptable | Med | Low | Mobile is explicitly a secondary target. If M8 testing shows it is unviable, ship desktop-only and note it. |

---

## 16. Assumptions and exclusions

### Assumptions

- Single-player only. The tag mechanic is a solo system, not local co-op.
- Desktop-first, mobile best-effort.
- Static hosting, no backend, no accounts, no telemetry.
- Save data is `localStorage` only — settings and best time. No cloud sync.
- You have, or will acquire, basic Blender competence for animation timing fixes in M5. If not, that milestone needs rescoping.
- English only. No localisation framework. Chinese characters appear as display text, hard-coded.
- One level. The architecture supports more; the plan does not budget for them.

### Explicit exclusions

- Free-roam 3D camera (§2)
- Local or online co-op
- Procedural generation
- Controller rumble / haptics (Gamepad API support is inconsistent)
- Accessibility beyond reduced-motion, rebindable keys, and shake control — no colourblind modes, no screen reader support
- Anti-cheat, leaderboards, achievements
- Console or native desktop builds
- WebGPU renderer

---

## 17. Decisions needed from you before M0

1. **TypeScript strict — confirm?** The plan assumes yes. It costs setup time and saves debugging time; on an agent-written codebase the type checker is doing a lot of review work for you.
2. **Art route.** AI generation, CC0 marketplace, or commission? This determines whether M5 is 18 h or 40 h and is the single biggest schedule variable.
3. **Mobile: real target or best-effort?** Affects M8 scope and the §8.5 budget.
4. **Keep the 2D prototype?** Recommend committing `buzhou.html` as `prototype/` on `main` — it is the design reference, and having a playable original to A/B the feel against is genuinely useful during M1–M2 tuning.
5. **Repo visibility and hosting.** Public GitHub + Cloudflare Pages is the zero-friction path.

---

*End of plan. Next action: create the repo, add `CLAUDE.md` from §14, and start a Claude Code session with: "Read docs/PLAN.md §§3, 4, 5, 12 and CLAUDE.md. Execute Milestone M0 per §13. Stop at the acceptance criteria and report."*
