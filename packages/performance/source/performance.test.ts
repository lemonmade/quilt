import {describe, it, expect, vi} from 'vitest';

import {createPerformance} from './performance.ts';

describe('createPerformance()', () => {
  it('records a navigation only once when end() is called twice', () => {
    const performance = createPerformance();
    const listener = vi.fn();
    performance.on('navigation', listener);

    const navigation = performance.start({
      target: new URL('https://example.com/'),
      at: 0,
    });

    const first = navigation.end({at: 10});
    const second = navigation.end({at: 20});

    expect(second).toBe(first);
    expect(first.status).toBe('completed');
    expect(first.duration).toBe(10);
    expect(performance.navigations).toStrictEqual([first]);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('does not record a cancellation after the navigation has ended', () => {
    const performance = createPerformance();
    const navigation = performance.start({
      target: new URL('https://example.com/'),
      at: 0,
    });

    const ended = navigation.end({at: 10});
    const cancelled = navigation.cancel({at: 20});

    expect(cancelled).toBe(ended);
    expect(cancelled.status).toBe('completed');
    expect(performance.navigations).toHaveLength(1);
  });

  it('records a cancellation only once when cancel() is called twice', () => {
    const performance = createPerformance();
    const navigation = performance.start({
      target: new URL('https://example.com/'),
    });

    navigation.cancel();
    navigation.cancel();

    expect(performance.navigations).toHaveLength(1);
    expect(performance.navigations[0]!.status).toBe('cancelled');
  });

  it('cancels the in-flight navigation when a new one starts', () => {
    const performance = createPerformance();
    const first = performance.start({target: new URL('https://example.com/a')});
    performance.start({target: new URL('https://example.com/b')});

    first.end();

    expect(performance.navigations).toHaveLength(1);
    expect(performance.navigations[0]!.status).toBe('cancelled');
  });
});
