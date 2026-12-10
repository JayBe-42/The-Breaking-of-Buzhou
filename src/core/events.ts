/**
 * Typed pub/sub. The only channel from sim to render (PLAN.md §5.2):
 * sim emits, render subscribes and spawns VFX.
 */
export type EventMap = Record<string, unknown>;
export type Handler<P> = (payload: P) => void;

export interface EventBus<E extends EventMap> {
  /** Subscribe. Returns an unsubscribe function. */
  on: <K extends keyof E>(event: K, handler: Handler<E[K]>) => () => void;
  off: <K extends keyof E>(event: K, handler: Handler<E[K]>) => void;
  emit: <K extends keyof E>(event: K, payload: E[K]) => void;
}

/** Events the simulation publishes. Grows milestone by milestone. */
export type SimEvents = {
  /** An entity entered the world. Position in metres. */
  spawned: { entityId: number; x: number; y: number; z: number };
};

export function createEventBus<E extends EventMap>(): EventBus<E> {
  const handlers = new Map<keyof E, Handler<never>[]>();

  function off<K extends keyof E>(event: K, handler: Handler<E[K]>): void {
    const list = handlers.get(event);
    // Replace rather than splice so an emit already iterating the old array is unaffected.
    if (list) handlers.set(event, list.filter((h) => h !== handler));
  }

  function on<K extends keyof E>(event: K, handler: Handler<E[K]>): () => void {
    handlers.set(event, [...(handlers.get(event) ?? []), handler]);
    return () => off(event, handler);
  }

  function emit<K extends keyof E>(event: K, payload: E[K]): void {
    const list = handlers.get(event) as Handler<E[K]>[] | undefined;
    if (!list) return;
    for (const handler of list) handler(payload);
  }

  return { on, off, emit };
}
