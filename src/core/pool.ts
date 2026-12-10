/**
 * Fixed-capacity object pool (CLAUDE.md rule 6). Everything is allocated up front;
 * acquire() returns null when exhausted instead of allocating in the hot loop.
 */
export interface PoolOptions<T> {
  capacity: number;
  create: () => T;
  /** Return an instance to its spawn state. Called on release. */
  reset: (item: T) => void;
}

export interface Pool<T> {
  acquire: () => T | null;
  release: (item: T) => void;
  available: () => number;
  active: () => number;
}

export function createPool<T>({ capacity, create, reset }: PoolOptions<T>): Pool<T> {
  const free: T[] = [];
  const inUse = new Set<T>();
  for (let i = 0; i < capacity; i++) free.push(create());

  return {
    acquire: () => {
      const item = free.pop();
      if (item === undefined) return null;
      inUse.add(item);
      return item;
    },
    release: (item) => {
      if (!inUse.delete(item)) return;
      reset(item);
      free.push(item);
    },
    available: () => free.length,
    active: () => inUse.size,
  };
}
