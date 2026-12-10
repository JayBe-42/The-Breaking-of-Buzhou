import { describe, expect, it, vi } from 'vitest';
import { createEventBus } from '../../src/core/events';

type TestEvents = {
  ping: { n: number };
  pong: { label: string };
};

describe('typed event bus', () => {
  it('delivers payloads to subscribers of that event only', () => {
    const bus = createEventBus<TestEvents>();
    const onPing = vi.fn();
    const onPong = vi.fn();
    bus.on('ping', onPing);
    bus.on('pong', onPong);
    bus.emit('ping', { n: 3 });
    expect(onPing).toHaveBeenCalledWith({ n: 3 });
    expect(onPong).not.toHaveBeenCalled();
  });

  it('supports multiple subscribers in subscription order', () => {
    const bus = createEventBus<TestEvents>();
    const order: string[] = [];
    bus.on('ping', () => order.push('a'));
    bus.on('ping', () => order.push('b'));
    bus.emit('ping', { n: 1 });
    expect(order).toEqual(['a', 'b']);
  });

  it('off() and the returned unsubscribe both remove a handler', () => {
    const bus = createEventBus<TestEvents>();
    const a = vi.fn();
    const b = vi.fn();
    bus.on('ping', a);
    const unsubscribeB = bus.on('ping', b);
    bus.off('ping', a);
    unsubscribeB();
    bus.emit('ping', { n: 1 });
    expect(a).not.toHaveBeenCalled();
    expect(b).not.toHaveBeenCalled();
  });

  it('is safe to unsubscribe during emit', () => {
    const bus = createEventBus<TestEvents>();
    const later = vi.fn();
    const unsubscribe = bus.on('ping', () => unsubscribe());
    bus.on('ping', later);
    bus.emit('ping', { n: 1 });
    expect(later).toHaveBeenCalledTimes(1);
  });

  it('emitting with no subscribers is a no-op', () => {
    const bus = createEventBus<TestEvents>();
    expect(() => bus.emit('pong', { label: 'x' })).not.toThrow();
  });
});
