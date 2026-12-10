import { SIM_DT } from '../data/balance';

/**
 * Simulation time. Advanced only by the fixed-timestep loop, one tick per sim step,
 * so sim code never needs a wall clock (PLAN.md §5.4).
 */
export class SimClock {
  /** Sim steps run since start, count. */
  tick = 0;
  /** Sim time since start, seconds. */
  seconds = 0;

  advance(): void {
    this.tick++;
    this.seconds = this.tick * SIM_DT;
  }
}
