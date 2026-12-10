# Buzhou — setup and execution runbook

**For:** James Bristow
**Target:** `C:\Dev\The-Breaking-of-Buzhou`
**Date:** 10/12/2026

Work through Part A once. Part B is the repeating loop you run ten times.

---

## Part A — One-time setup

### A1. Install Node.js

Claude Code will run `npm` constantly. You need Node independently of Claude Code itself.

1. Download the current **LTS** installer (Node 22 or newer) from <https://nodejs.org/en/download>
2. Run it. Accept defaults. Tick "Automatically install the necessary tools" if offered.
3. Open a **new** PowerShell window and verify:

```powershell
node --version
npm --version
```

Both must print a version. If `node` is not recognised, reboot — the installer modifies `PATH` and not all shells pick it up immediately.

### A2. Install Git for Windows

Two reasons: version control, and Claude Code uses Git Bash for its Bash tool on native Windows. Without it, it falls back to PowerShell, which works but is a worse fit for the npm-centric commands throughout this project.

1. Download from <https://git-scm.com/downloads/win>
2. Run the installer. Defaults are fine, **except**: when asked about the default editor, pick something you actually have (VS Code or Notepad++), not Vim.
3. Verify in a new PowerShell window:

```powershell
git --version
```

### A3. Install Claude Code

In PowerShell:

```powershell
irm https://claude.ai/install.ps1 | iex
```

The command shows no progress while downloading. When it finishes, **open a new terminal window** and verify:

```powershell
claude --version
claude doctor
```

`claude doctor` prints an install and settings health check. Read it — it will tell you if Git Bash wasn't found.

Notes:
- You do **not** need Administrator rights.
- If you see `'irm' is not recognized`, you're in CMD not PowerShell. Open PowerShell.
- Requires a Pro, Max, Team, Enterprise or Console account. The free plan does not include Claude Code.
- Native installs auto-update in the background.

### A4. Log in

```powershell
cd C:\Dev\The-Breaking-of-Buzhou
claude
```

First run opens a browser to authenticate. Complete it, then type `/exit` to come back out.

### A5. Fix CLAUDE.md

The version in `PLAN.md` §14 contains a nested code fence that breaks when copy-pasted. Replace your `CLAUDE.md` with the clean `CLAUDE.md` delivered alongside this runbook.

Open it and confirm it ends with the "Known traps" section and contains no stray ``` ``` `` markers mid-file.

### A6. Save the 2D prototype as the design reference

```powershell
cd C:\Dev\The-Breaking-of-Buzhou
mkdir prototype
```

Save `buzhou.html` from the earlier chat message into `prototype\buzhou.html`.

This matters more than it looks. During M1 and M2 you will be tuning 3D movement and combat by feel, and having the original open in a second browser tab to A/B against is the only objective reference you have.

### A7. Initialise the repository

```powershell
cd C:\Dev\The-Breaking-of-Buzhou
git init -b main
```

Create `.gitignore` at the root with this content:

```gitignore
node_modules/
dist/
tmp/
.vite/
*.local
.DS_Store
Thumbs.db
.env
.env.*
!.env.example
playwright-report/
test-results/
```

Then:

```powershell
git add .
git commit -m "Design plan, agent working agreement, 2D prototype reference"
```

### A8. Record the §17 decisions

`PLAN.md` §17 asks five questions. Do not skip this — question 2 is a 20-hour schedule swing and Claude Code will otherwise guess.

Create `docs\decisions\0001-project-setup.md`. My recommended answers are pre-filled; change what you disagree with, delete the reasoning, commit it.

```markdown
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
PLAN.md §15 R1.

## 3. Mobile support
**Best-effort, not a gate.** Touch controls and render scaling are built in
M8. If performance on a real device is unacceptable, ship desktop-only and
note the limitation. Mobile does not block M9.

## 4. 2D prototype
**Committed at `prototype/buzhou.html`.** Read-only design reference. Used to
A/B game feel during M1–M2 tuning.

## 5. Hosting
**Public GitHub repository, deployed to Cloudflare Pages.** Static build, no
backend. Repository public from the outset — nothing in it is sensitive and
it simplifies CI and Pages setup.
```

Commit it:

```powershell
git add docs\decisions\0001-project-setup.md
git commit -m "ADR 0001: project setup decisions"
```

### A9. Create the GitHub repository

```powershell
gh repo create The-Breaking-of-Buzhou --public --source=. --remote=origin --push
```

If you don't have the GitHub CLI, install it (<https://cli.github.com>) or create the repo through the web interface and:

```powershell
git remote add origin https://github.com/<your-username>/The-Breaking-of-Buzhou.git
git push -u origin main
```

**Setup is done.** You should have Node, Git, Claude Code, an initialised repo with three documents and a prototype, and a remote.

---

## Part B — The execution loop

You will run this ten times, once per milestone (M0 through M9). Each is a **separate Claude Code session**. Do not run two milestones in one session — context degrades and the agent starts contradicting earlier decisions.

### B1. Start the session

```powershell
cd C:\Dev\The-Breaking-of-Buzhou
claude
```

### B2. Enter plan mode before giving the task

Press **Shift+Tab twice**. The footer will show plan mode is active.

Plan mode makes Claude Code read and propose without writing files. You review the approach before any code exists. This is the single highest-value habit in this whole workflow — a bad architectural decision caught in plan mode costs a minute; caught after implementation it costs a session.

### B3. Give the milestone prompt

Copy the prompt for the current milestone from Part C below. Paste it. Read the plan it produces.

- If the plan is right: accept it and let it execute.
- If it's wrong: say what's wrong and ask it to revise. Still in plan mode.
- If it wants to deviate from `PLAN.md`: make it justify the deviation and write an ADR.

### B4. Let it work

It will run for a while. Interrupt (Esc) if you see it going somewhere wrong — don't wait politely for it to finish being wrong.

### B5. Verify at the acceptance gate

When it reports completion, it should have already run the four checks. If it hasn't pasted the output, make it:

```
Run typecheck, lint, test and build, and paste the full output.
```

Then **verify the acceptance criteria yourself**. Run the game. For M1 that means actually jumping around the test course and judging whether it feels right. The agent cannot assess game feel; that's your job and it is the only part of this it genuinely cannot do.

### B6. Commit and close out

```
Commit this milestone with a descriptive message, then give me a three-line
summary of what changed and anything you had to work around.
```

Then push:

```powershell
git push
```

Type `/exit`. Start the next milestone fresh.

### B7. Between milestones

- After **M4**, split `PLAN.md` §13 into `docs/milestones/M5.md`, `M6.md`, etc. and reference the individual file in later prompts. By then the plan file is too large to load repeatedly.
- If a session goes long and the agent starts repeating itself or forgetting decisions, `/clear` and restart with a fresh prompt naming what's already done.

---

## Part C — Milestone prompts

Copy these verbatim. Each assumes plan mode is on.

### M0 — Scaffold

```
Read docs/PLAN.md sections 3, 4, 5, 12 and 13 (M0 only), plus CLAUDE.md and
docs/decisions/0001-project-setup.md.

Execute Milestone M0: project scaffold.

Deliverables:
- Vite + TypeScript strict + three.js + Rapier, booting to a grey ground
  plane with a capsule and a fixed camera
- Fixed-timestep loop at 60 Hz with render interpolation per PLAN.md §5.1
- The directory structure from PLAN.md §4, with empty placeholder modules
- ESLint configured, including the no-restricted-imports guard on src/sim/**
  described in PLAN.md §5.2
- Vitest and Playwright configured
- scripts/shot.ts: a Playwright script that boots the dev server, loads the
  game, waits for N frames, and writes a PNG to tmp/shots/
- GitHub Actions CI running typecheck, lint, test and build

Stop at the M0 acceptance criteria and report. Do not start M1.
```

### M1 — Character controller

```
Read docs/PLAN.md sections 5, 6.1, 6.2 and 13 (M1 only), plus CLAUDE.md.

Execute Milestone M1: character controller.

Use the Rapier KinematicCharacterController. Implement the full movement
specification in PLAN.md §6.2 including coyote time, jump buffering,
variable jump height, air control, slope handling and step-up.

Build a greybox test course with gaps of 2, 4 and 6 metres and steps of 0.3
and 0.6 metres. Add a debug overlay showing velocity, grounded state and the
current movement FSM state.

Verify framerate independence: the jump arc must be identical at 30 and 144
fps. Measure the jump apex and confirm 2.4 m ±0.05.

Stop at the M1 acceptance criteria and report. Do not start M2.
```

### M2 — Combat core

```
Read docs/PLAN.md sections 5, 6.3 and 13 (M2 only), plus CLAUDE.md.

Execute Milestone M2: combat core.

Melee hitbox sweeps driven by timeline events, combo chains, both qi blast
forms, damage application, i-frames, knockback, hit-stop and camera impulse.
Tag swap between the two characters.

Add a static damage dummy with a visible HP readout.

Write Vitest coverage for damage calculation, qi economy, combo window
timing and i-frame duration. These must run headless with no browser and no
three.js import.

Stop at the M2 acceptance criteria and report. Do not start M3.
```

### M3 — Enemies

```
Read docs/PLAN.md sections 5.3, 6.4 and 13 (M3 only), plus CLAUDE.md.

Execute Milestone M3: enemies.

All four types per PLAN.md §6.4 with FSM AI, pooling, and a trigger-volume
spawner. Every attack needs a readable wind-up of at least 300 ms with a
distinct pose.

Verify 24 simultaneous enemies hold 60 fps. Verify enemies do not fall
through floors, snag on geometry, or stack inside each other.

Stop at the M3 acceptance criteria and report. Do not start M4.
```

### M4 — Level greybox *(the critical gate)*

```
Read docs/PLAN.md sections 10 and 13 (M4 only), plus CLAUDE.md.

Execute Milestone M4: level greybox.

Build the full 640 m Buzhou layout in primitives per PLAN.md §10 — all six
zones, pits, checkpoint shrines, encounter beats and the boss trigger.
Level layout lives in src/data/levelBuzhou.ts as data, not hand-placed
objects in code.

Verify a full run to the boss trigger is completable in 7–11 minutes with no
dead ends and no unintended skips. Confirm the pacing rule in §10.3 holds.

Stop at the M4 acceptance criteria and report. Do not start M5.
```

> **Stop here and play it properly.** M4 is the "is this game actually fun?" gate. Everything after it is production cost. If the greybox is dull, fix the design now — in untextured boxes, where changes are cheap. Do not proceed to art hoping that art will fix it. It won't.

### M5 — Characters and animation

```
Read docs/PLAN.md sections 6.3, 8.1, 8.2 and 13 (M5 only), plus CLAUDE.md
and docs/decisions/0001-project-setup.md.

Execute Milestone M5: characters and animation.

Note the 6-hour timebox on AI mesh generation in ADR 0001 and the fallback
to CC0 assets. Tell me when you hit it rather than pushing on.

Wire the 13-clip set per character into an animation state machine with
crossfade blending. Connect the timeline events to the combat hitboxes built
in M2 — combat timing must be unchanged from the M4 greybox tuning.

Verify no T-pose frames or visible pops across any transition. Re-run the M2
combat tests.

Stop at the M5 acceptance criteria and report.
```

### M6 — Boss

```
Read docs/PLAN.md sections 6.5, 7 and 13 (M6 only), plus CLAUDE.md.

Execute Milestone M6: Gonggong.

Both phases with all attacks per PLAN.md §6.5, arena lock, camera transition,
phase-shift sequence, death sequence and the rift-seal payoff.

Every attack must be dodgeable with correct play. Budget real screen time for
the seal sequence — it is the emotional payoff of the whole level.

Stop at the M6 acceptance criteria and report.
```

### M7 — Art pass

```
Read docs/PLAN.md sections 8.3, 8.4, 8.5 and 13 (M7 only), plus CLAUDE.md.

Execute Milestone M7: art pass.

Environment kit with InstancedMesh, materials, lighting, shadows, the rift
shader per §8.4, all VFX, and the post-processing chain.

The performance budget in §8.5 is a requirement, not a target. Measure it and
paste the numbers — draw calls, triangles, frame time. Use scripts/shot.ts to
check your own visual work; do not describe how something looks without
having rendered and read a screenshot of it.

Stop at the M7 acceptance criteria and report.
```

### M8 — Audio, UI, polish

```
Read docs/PLAN.md sections 9, 11 and 13 (M8 only), plus CLAUDE.md.

Execute Milestone M8: audio, UI and polish.

Full cue registry, music layers, HUD, all screens, settings with
localStorage persistence, mobile touch controls, prefers-reduced-motion
support, and a difficulty balance pass.

Every audio asset must have its licence recorded in
public/assets/CREDITS.md as it is added.

Verify on desktop Chrome, Firefox and Safari, and on mobile Safari and
Chrome. No console errors. Lighthouse performance 85 or better.

Stop at the M8 acceptance criteria and report.
```

### M9 — Ship

```
Read docs/PLAN.md section 13 (M9 only) and CLAUDE.md.

Execute Milestone M9: ship.

Deploy to Cloudflare Pages. Complete CREDITS.md. Write a README with
controls, a short description and the live link.

Then stop — I'll playtest with three people and bring back findings.
Fix only what they actually stumble on, nothing else.
```

---

## Part D — Working habits that matter

**Plan mode before every milestone.** Shift+Tab twice. Review before it writes.

**One milestone per session, then `/exit`.** Long sessions drift. Fresh context per milestone keeps the agent honest against the plan.

**Commit at every gate.** When something breaks three milestones later, you want a clean bisect.

**Make it show you the output.** "Tests pass" without pasted output is an assertion, not evidence. `CLAUDE.md` requires the paste; enforce it.

**You own game feel.** The agent can verify that a jump reaches 2.4 m. It cannot tell you whether the jump feels good. Play the build at every milestone and trust your own read over its report.

**Interrupt early.** Esc the moment you see it heading somewhere wrong. Letting it finish being wrong wastes the session and pollutes the context.

**When it deviates, demand an ADR.** Silent divergence from the plan is how a coherent architecture becomes a pile of special cases.

---

## Part E — When things go wrong

| Symptom | Fix |
|---|---|
| `claude` not recognised after install | Open a **new** terminal. If still failing, run `claude doctor`, then see <https://code.claude.com/docs/en/troubleshoot-install> |
| Agent keeps violating the sim/render split | The ESLint rule isn't wired. Make it fix the rule first, before any more code |
| Agent says tests pass but they don't | Make it paste raw output. Add `--reporter=verbose` to the test command |
| Rapier fails to load | `optimizeDeps.exclude` and `await RAPIER.init()` — both in `CLAUDE.md` known traps |
| Session drifting, repeating itself | `/clear`, restart with a prompt stating what's already complete |
| Milestone taking far longer than estimated | Stop. Ask it to list what's blocking. Usually scope crept — cut back to the acceptance criteria and nothing more |
| Stuck on art generation | ADR 0001 sets a 6-hour timebox. Honour it. Switch to CC0 |

---

## Sources

- [Claude Code advanced setup](https://code.claude.com/docs/en/setup) — install commands, system requirements, Windows notes
- [Node.js downloads](https://nodejs.org/en/download)
- [Git for Windows](https://git-scm.com/downloads/win)
