/**
 * Seeded PRNG (mulberry32). The only source of randomness permitted in src/sim
 * (PLAN.md §5.4). Same seed, same sequence, on every platform.
 */
export interface Rng {
  /** Uniform float in [0, 1). */
  next: () => number;
  /** Uniform float in [min, max). */
  range: (min: number, max: number) => number;
  /** Restart the sequence from a new seed. */
  seed: (seed: number) => void;
}

const UINT32_RANGE = 4294967296;

export function createRng(initialSeed: number): Rng {
  let state = initialSeed >>> 0;

  function next(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / UINT32_RANGE;
  }

  return {
    next,
    range: (min, max) => min + next() * (max - min),
    seed: (seed) => {
      state = seed >>> 0;
    },
  };
}
