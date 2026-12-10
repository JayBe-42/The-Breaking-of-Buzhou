import { describe, expect, it } from 'vitest';
import { createPool } from '../../src/core/pool';

type Thing = { value: number };

function makePool(capacity: number) {
  let created = 0;
  const pool = createPool<Thing>({
    capacity,
    create: () => {
      created++;
      return { value: 0 };
    },
    reset: (t) => {
      t.value = 0;
    },
  });
  return { pool, created: () => created };
}

describe('object pool', () => {
  it('preallocates capacity up front', () => {
    const { pool, created } = makePool(4);
    expect(created()).toBe(4);
    expect(pool.available()).toBe(4);
  });

  it('reuses released instances without allocating', () => {
    const { pool, created } = makePool(2);
    const a = pool.acquire();
    expect(a).not.toBeNull();
    pool.release(a!);
    const b = pool.acquire();
    expect(b).toBe(a);
    expect(created()).toBe(2);
  });

  it('resets an instance on release', () => {
    const { pool } = makePool(1);
    const a = pool.acquire()!;
    a.value = 42;
    pool.release(a);
    expect(pool.acquire()!.value).toBe(0);
  });

  it('returns null when exhausted rather than growing', () => {
    const { pool, created } = makePool(2);
    pool.acquire();
    pool.acquire();
    expect(pool.acquire()).toBeNull();
    expect(created()).toBe(2);
  });

  it('tracks active count', () => {
    const { pool } = makePool(3);
    const a = pool.acquire()!;
    pool.acquire();
    expect(pool.active()).toBe(2);
    pool.release(a);
    expect(pool.active()).toBe(1);
  });

  it('ignores double release', () => {
    const { pool } = makePool(2);
    const a = pool.acquire()!;
    pool.release(a);
    pool.release(a);
    expect(pool.available()).toBe(2);
  });
});
