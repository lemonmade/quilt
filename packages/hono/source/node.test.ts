import {describe, it, expect, vi} from 'vitest';
import type {IncomingMessage, ServerResponse} from 'node:http';
import {Hono} from 'hono';

const {getRequestListener} = vi.hoisted(() => ({
  getRequestListener: vi.fn((_fetch: unknown) => vi.fn(async () => {})),
}));

vi.mock('@hono/node-server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@hono/node-server')>()),
  getRequestListener,
}));

import {handleRequest} from './node.ts';

describe('handleRequest()', () => {
  it('reuses the request listener for the same app', async () => {
    const app = new Hono();
    const request = {} as IncomingMessage;
    const response = {} as ServerResponse;

    await handleRequest(app, request, response);
    await handleRequest(app, request, response);

    expect(getRequestListener).toHaveBeenCalledTimes(1);

    const listener = getRequestListener.mock.results[0]!.value;
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenCalledWith(request, response);
  });

  it('creates a separate request listener for each app', async () => {
    getRequestListener.mockClear();

    await handleRequest(
      new Hono(),
      {} as IncomingMessage,
      {} as ServerResponse,
    );
    await handleRequest(
      new Hono(),
      {} as IncomingMessage,
      {} as ServerResponse,
    );

    expect(getRequestListener).toHaveBeenCalledTimes(2);
  });
});
