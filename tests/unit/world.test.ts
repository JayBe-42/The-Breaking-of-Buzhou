import { beforeAll, describe, expect, it } from 'vitest';
import { CAPSULE_HALF_HEIGHT, CAPSULE_RADIUS, CAPSULE_SPAWN_Y, SIM_DT } from '../../src/data/balance';
import { createSimWorld, initPhysics } from '../../src/sim/world';

const RESTING_Y = CAPSULE_RADIUS + CAPSULE_HALF_HEIGHT;
const TWO_SECONDS = Math.round(2 / SIM_DT);

beforeAll(async () => {
  await initPhysics();
});

describe('sim world', () => {
  it('spawns the capsule above the ground', () => {
    const world = createSimWorld();
    expect(world.capsule.pos.y).toBeCloseTo(CAPSULE_SPAWN_Y, 6);
    expect(CAPSULE_SPAWN_Y).toBeGreaterThan(RESTING_Y);
    world.dispose();
  });

  it('drops the capsule to rest on the ground plane', () => {
    const world = createSimWorld();
    for (let i = 0; i < TWO_SECONDS; i++) world.step();
    expect(world.capsule.pos.y).toBeCloseTo(RESTING_Y, 2);
    expect(world.capsule.pos.x).toBeCloseTo(0, 6);
    expect(world.capsule.pos.z).toBeCloseTo(0, 6);
    world.dispose();
  });

  it('keeps the capsule upright (rotations locked)', () => {
    const world = createSimWorld();
    for (let i = 0; i < TWO_SECONDS; i++) world.step();
    expect(world.capsule.rot.w).toBeCloseTo(1, 6);
    world.dispose();
  });

  it('records the previous tick for render interpolation', () => {
    const world = createSimWorld();
    world.step();
    const before = { ...world.capsule.pos };
    world.step();
    expect(world.capsule.prevPos).toEqual(before);
    expect(world.capsule.pos.y).toBeLessThan(before.y);
    world.dispose();
  });

  it('is deterministic: identical worlds produce bit-identical state', () => {
    const a = createSimWorld();
    const b = createSimWorld();
    for (let i = 0; i < 90; i++) {
      a.step();
      b.step();
      expect(a.capsule.pos).toEqual(b.capsule.pos);
    }
    a.dispose();
    b.dispose();
  });
});
