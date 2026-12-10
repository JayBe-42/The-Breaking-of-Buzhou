// Bootstrap only: wire sim, render and loop together, then hand off to rAF.
import { createFixedLoop } from './core/loop';
import { createGameView } from './render/scene';
import { createSimWorld, initPhysics } from './sim/world';
import { createDebugReadout } from './ui/debug';

/** Read-only hook for scripts/shot.ts and Playwright. Never read by game code. */
interface BuzhouTestHook {
  frame: number;
  tick: number;
  fps: number;
}

declare global {
  interface Window {
    __BUZHOU__?: BuzhouTestHook;
  }
}

const MS_PER_SECOND = 1000;

async function boot(): Promise<void> {
  const container = document.getElementById('app');
  if (!container) throw new Error('Missing #app container');

  await initPhysics();
  const sim = createSimWorld();
  const view = createGameView(container, sim);
  const debug = createDebugReadout(container);
  const loop = createFixedLoop({ step: sim.step, draw: view.draw });
  const hook: BuzhouTestHook = { frame: 0, tick: 0, fps: 0 };
  window.__BUZHOU__ = hook;

  const resize = (): void => view.resize(container.clientWidth, container.clientHeight);
  window.addEventListener('resize', resize);
  resize();

  let last = performance.now();
  const frame = (now: number): void => {
    const delta = (now - last) / MS_PER_SECOND;
    last = now;
    loop.advance(delta);
    debug.update(delta, loop.clock.tick);
    hook.frame++;
    hook.tick = loop.clock.tick;
    hook.fps = debug.fps();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void boot();
