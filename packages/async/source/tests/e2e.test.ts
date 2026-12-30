import {describe, it, expect, vi} from 'vitest';
import {effect} from '@quilted/signals';

import {AsyncAction} from '../AsyncAction.ts';
import {AsyncActionCache} from '../AsyncActionCache.ts';

describe('AsyncAction', () => {
  it('can yield values for pending actions', async () => {
    const sleep = (ms = 0) =>
      new Promise<void>((resolve) => setTimeout(resolve, ms));

    const action = new AsyncAction(async (_, {yield: yieldValue}) => {
      let buffer = '';

      buffer += 'Hello';
      yieldValue(buffer);
      await sleep();

      buffer += ' world';
      yieldValue(buffer);
      await sleep();

      buffer += '!';
      return buffer;
    });

    const spy = vi.fn();
    effect(() => {
      spy(action.value);
    });

    await action.run();

    expect(action.status).toBe('resolved');
    expect(action.value).toBe('Hello world!');

    expect(spy).toHaveBeenNthCalledWith(1, undefined);
    expect(spy).toHaveBeenNthCalledWith(2, 'Hello');
    expect(spy).toHaveBeenNthCalledWith(3, 'Hello world');
    expect(spy).toHaveBeenNthCalledWith(4, 'Hello world!');
  });
});

describe('AsyncActionCache', () => {
  const getGreeting = async (name: string) => `Hello ${name}!`;

  describe('create()', () => {
    it('returns a wrapper around an async function', async () => {
      const cache = new AsyncActionCache();
      const greet = cache.create(() => new AsyncAction(getGreeting), {
        key: ['greet'],
      });

      expect(greet).toHaveProperty('key', ['greet']);
      expect(greet).toHaveProperty('id', expect.stringContaining('greet'));

      const result = await greet.run('Winston');
      expect(result).toBe('Hello Winston!');
    });

    it('returns the same entry for a given key', async () => {
      const cache = new AsyncActionCache();
      const entry1 = cache.create(() => new AsyncAction(getGreeting), {
        key: 'key',
      });
      const entry2 = cache.create(() => new AsyncAction(getGreeting), {
        key: 'key',
      });

      expect(entry1).toBe(entry2);
    });

    it('returns different entries for different keys', async () => {
      const cache = new AsyncActionCache();
      const entry1 = cache.create(() => new AsyncAction(getGreeting), {
        key: 'key1',
      });
      const entry2 = cache.create(() => new AsyncAction(getGreeting), {
        key: 'key2',
      });

      expect(entry1).not.toBe(entry2);
    });

    it('passes through an abort signal to the async function', async () => {
      const cache = new AsyncActionCache();
      const abortController = new AbortController();
      const spy = vi.fn();
      const reason = new Error('Abort');

      const waitUntilAbort = cache.create(
        () =>
          new AsyncAction(async (_, {signal}) => {
            signal.addEventListener('abort', () => {
              spy(signal.reason);
            });
          }),
      );

      const promise = waitUntilAbort.run(undefined, {
        signal: abortController.signal,
      });

      abortController.abort(reason);

      await expect(promise).rejects.toThrow(reason);
      expect(spy).toHaveBeenCalledWith(reason);
    });

    it('provides an abort() method to manually abort the fetch function', async () => {
      const cache = new AsyncActionCache();
      const spy = vi.fn();
      const reason = new Error('Abort');

      const waitUntilAbort = cache.create(
        () =>
          new AsyncAction(async (_, {signal}) => {
            signal.addEventListener('abort', () => {
              spy(signal.reason);
            });
          }),
      );

      const promise = waitUntilAbort.run();

      promise.source.abort(reason);

      await expect(promise).rejects.toThrow(reason);
      expect(spy).toHaveBeenCalledWith(reason);
    });
  });

  describe('run()', () => {
    it('calls an async function and puts it in the cache', async () => {
      const cache = new AsyncActionCache();

      const result = await cache.run(getGreeting, {
        key: ['greet'],
        input: 'Winston',
      });

      expect(result).toBe('Hello Winston!');

      const entry = cache.get(['greet'])!;

      expect(entry).toMatchObject({
        status: 'resolved',
        value: 'Hello Winston!',
      });
      expect(entry.finished).toMatchObject({
        status: 'resolved',
        input: 'Winston',
        value: 'Hello Winston!',
      });
    });
  });
});

describe('AsyncActionCache filtering', () => {
  async function createCache() {
    const cache = new AsyncActionCache();
    await cache.run(async () => 'a', {key: 'a', tags: ['user']});
    cache.create(() => new AsyncAction(async () => 'b'), {
      key: 'b',
      tags: ['user'],
    });
    await cache.run(async () => 'c', {key: 'c', tags: ['post']});
    return cache;
  }

  it('applies both tags and status when filtering', async () => {
    const cache = await createCache();

    expect(
      cache.filter({tags: ['user'], status: 'resolved'}).map(({id}) => id),
    ).toStrictEqual(['a']);
    expect(cache.find({tags: ['user'], status: 'pending'})?.id).toBe('b');
    expect(cache.find({tags: ['post'], status: 'pending'})).toBeUndefined();
  });

  it('applies both tags and status when deleting', async () => {
    const cache = await createCache();

    cache.delete({tags: ['user'], status: 'resolved'});

    expect([...cache.keys()]).toStrictEqual(['b', 'c']);
  });

  it('exposes the generated key for entries without an explicit key', () => {
    const cache = new AsyncActionCache();
    const entry = cache.create(() => new AsyncAction(async () => 'value'));

    expect(entry.key).toBe(entry.id);
    expect(entry.key).toMatch(/^_anonymous:/);
    expect(cache.get(entry.key)).toBe(entry);
  });

  it('initializes watchers for entries added with put()', () => {
    const cache = new AsyncActionCache();
    const entry = cache.put(new AsyncAction(async () => 'value'), {key: 'a'});

    expect(entry.watchers).toBe(0);
  });
});
