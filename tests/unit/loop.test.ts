import { describe, expect, it } from 'vitest';
import { createFixedLoop } from '../../src/core/loop';
import { MAX_FRAME_DELTA, MAX_SIM_STEPS, SIM_DT } from '../../src/data/balance';

function harness() {
  const record = { steps: 0, draws: 0, lastAlpha: -1 };
  const loop = createFixedLoop({
    step: () => {
      record.steps++;
    },
    draw: (alpha) => {
      record.draws++;
      record.lastAlpha = alpha;
    },
  });
  return { loop, record };
}

describe('fixed-timestep loop', () => {
  it('runs 60 Hz with a 16.667 ms step', () => {
    expect(SIM_DT).toBeCloseTo(1 / 60, 10);
  });

  it('steps once per whole SIM_DT accumulated and draws once per frame', () => {
    const { loop, record } = harness();
    loop.advance(SIM_DT * 2.5);
    expect(record.steps).toBe(2);
    expect(record.draws).toBe(1);
    expect(record.lastAlpha).toBeCloseTo(0.5, 6);
  });

  it('carries the remainder between frames', () => {
    const { loop, record } = harness();
    loop.advance(SIM_DT * 0.6);
    expect(record.steps).toBe(0);
    loop.advance(SIM_DT * 0.6);
    expect(record.steps).toBe(1);
    expect(record.lastAlpha).toBeCloseTo(0.2, 6);
  });

  it('keeps alpha in [0, 1)', () => {
    const { loop, record } = harness();
    for (let i = 0; i < 500; i++) {
      loop.advance(0.007 + (i % 7) * 0.003);
      expect(record.lastAlpha).toBeGreaterThanOrEqual(0);
      expect(record.lastAlpha).toBeLessThan(1);
    }
  });

  it(`caps a single frame at ${MAX_SIM_STEPS} steps (spiral-of-death guard)`, () => {
    const { loop, record } = harness();
    loop.advance(MAX_FRAME_DELTA);
    expect(record.steps).toBe(MAX_SIM_STEPS);
  });

  it(`clamps frame delta to ${MAX_FRAME_DELTA} s`, () => {
    const { loop, record } = harness();
    loop.advance(10);
    expect(record.steps).toBe(MAX_SIM_STEPS);
    // A clamped hitch must not leave a backlog that keeps the sim catching up for seconds.
    expect(loop.backlog()).toBeLessThan(SIM_DT);
    expect(record.lastAlpha).toBeLessThan(1);
  });

  it('ignores negative deltas', () => {
    const { loop, record } = harness();
    loop.advance(-1);
    expect(record.steps).toBe(0);
    expect(record.draws).toBe(1);
  });

  it.each([30, 60, 144])('runs the same number of sim steps over 1 s at %i fps', (fps) => {
    const { loop, record } = harness();
    for (let i = 0; i < fps; i++) loop.advance(1 / fps);
    // Floating-point accumulation can leave the last step a hair short of SIM_DT.
    expect(record.steps).toBeGreaterThanOrEqual(59);
    expect(record.steps).toBeLessThanOrEqual(60);
  });

  it('counts total sim ticks', () => {
    const { loop } = harness();
    loop.advance(SIM_DT * 3.1);
    expect(loop.clock.tick).toBe(3);
    expect(loop.clock.seconds).toBeCloseTo(SIM_DT * 3, 10);
  });
});
