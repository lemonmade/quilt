import {describe, it, expect} from 'vitest';
import {signal, type Signal} from '@preact/signals-core';

import {signalToIterator} from '../iterator.ts';

function trackSubscriptions<T>(value: Signal<T>) {
  const tracked = {active: 0};
  const subscribe = value.subscribe.bind(value);

  value.subscribe = (callback) => {
    const unsubscribe = subscribe(callback);
    tracked.active += 1;
    let done = false;
    return () => {
      if (!done) tracked.active -= 1;
      done = true;
      unsubscribe();
    };
  };

  return tracked;
}

describe('signalToIterator()', () => {
  it('yields the current value, then each new value', async () => {
    const count = signal(0);
    const iterator = signalToIterator(count);

    expect(await iterator.next()).toStrictEqual({value: 0, done: false});

    const next = iterator.next();
    await Promise.resolve();
    count.value = 1;
    expect(await next).toStrictEqual({value: 1, done: false});

    await iterator.return();
  });

  it('unsubscribes when the consumer breaks out of the loop', async () => {
    const count = signal(0);
    const subscriptions = trackSubscriptions(count);
    const values: number[] = [];

    setTimeout(() => {
      count.value = 1;
    }, 0);

    for await (const value of signalToIterator(count)) {
      values.push(value);
      if (value === 1) break;
    }

    expect(values).toStrictEqual([0, 1]);
    expect(subscriptions.active).toBe(0);
  });

  it('does not subscribe if the iterator is returned before it starts', async () => {
    const count = signal(0);
    const subscriptions = trackSubscriptions(count);

    const iterator = signalToIterator(count);
    await iterator.return();

    expect(subscriptions.active).toBe(0);
  });

  it('never subscribes when the abort signal is already aborted', async () => {
    const count = signal(0);
    const subscriptions = trackSubscriptions(count);
    const controller = new AbortController();
    controller.abort();

    const values: number[] = [];
    for await (const value of signalToIterator(count, {
      signal: controller.signal,
    })) {
      values.push(value);
    }

    expect(values).toStrictEqual([0]);
    expect(subscriptions.active).toBe(0);
  });

  it('unsubscribes when the abort signal is aborted', async () => {
    const count = signal(0);
    const subscriptions = trackSubscriptions(count);
    const controller = new AbortController();
    const values: number[] = [];

    setTimeout(() => {
      count.value = 1;
      setTimeout(() => controller.abort(), 0);
    }, 0);

    for await (const value of signalToIterator(count, {
      signal: controller.signal,
    })) {
      values.push(value);
    }

    expect(values).toStrictEqual([0, 1]);
    expect(subscriptions.active).toBe(0);
  });
});
