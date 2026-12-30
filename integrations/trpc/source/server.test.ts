import {describe, it, expect} from 'vitest';
import {initTRPC, TRPCError} from '@trpc/server';

import {createDirectClient} from './server.ts';

// A transformer whose serialized form differs from the original value, so that
// running only one half of it would corrupt the result.
const wrappingTransformer = {
  serialize: (value: unknown) => ({wrapped: value}),
  deserialize: (value: any) => value?.wrapped,
};

describe('createDirectClient()', () => {
  it('returns procedure results as-is when the router has a transformer', async () => {
    const t = initTRPC.create({transformer: wrappingTransformer});
    const date = new Date('2024-01-01T00:00:00.000Z');

    const router = t.router({
      echo: t.procedure
        .input((value) => value as {message: string})
        .query(({input}) => ({message: input.message, date})),
    });

    const client = createDirectClient(router);
    const result = await client.query('echo', {message: 'hello'});

    expect(result).toStrictEqual({message: 'hello', date});
  });

  it('returns procedure results without a transformer', async () => {
    const t = initTRPC.create();

    const router = t.router({
      add: t.procedure
        .input((value) => value as {a: number; b: number})
        .mutation(({input}) => input.a + input.b),
    });

    const client = createDirectClient(router);

    expect(await client.mutation('add', {a: 1, b: 2})).toBe(3);
  });

  it('rejects with errors thrown by procedures', async () => {
    const t = initTRPC.create();

    const router = t.router({
      fail: t.procedure.query(() => {
        throw new TRPCError({code: 'NOT_FOUND', message: 'Nope'});
      }),
    });

    const client = createDirectClient(router);

    await expect(client.query('fail')).rejects.toThrow('Nope');
  });
});
