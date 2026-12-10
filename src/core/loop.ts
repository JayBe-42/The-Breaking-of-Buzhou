import { MAX_FRAME_DELTA, MAX_SIM_STEPS, SIM_DT } from '../data/balance';
import { SimClock } from './time';

export interface FixedLoopHooks {
  /** Advance the simulation by exactly SIM_DT. */
  step: (dt: number) => void;
  /** Render, interpolating between the previous and current sim state by alpha ∈ [0, 1). */
  draw: (alpha: number) => void;
}

export interface FixedLoop {
  /** Feed one rendered frame's wall-clock delta, seconds. Runs 0..MAX_SIM_STEPS sim steps, then draws once. */
  advance: (frameDelta: number) => void;
  /** Unconsumed accumulator time, seconds. */
  backlog: () => number;
  readonly clock: SimClock;
}

/**
 * Fixed-timestep accumulator with render interpolation (PLAN.md §5.1).
 * Holds no rAF or browser reference, so it runs headless under Vitest.
 */
export function createFixedLoop(hooks: FixedLoopHooks): FixedLoop {
  const clock = new SimClock();
  let accumulator = 0;

  function advance(frameDelta: number): void {
    accumulator += Math.min(Math.max(frameDelta, 0), MAX_FRAME_DELTA);
    let steps = 0;
    while (accumulator >= SIM_DT && steps < MAX_SIM_STEPS) {
      hooks.step(SIM_DT);
      clock.advance();
      accumulator -= SIM_DT;
      steps++;
    }
    // Spiral-of-death guard: when the step cap is hit, drop whole steps the device could
    // not keep up with. The game slows down rather than stuttering through a backlog.
    if (accumulator >= SIM_DT) accumulator %= SIM_DT;
    hooks.draw(accumulator / SIM_DT);
  }

  return { advance, backlog: () => accumulator, clock };
}
