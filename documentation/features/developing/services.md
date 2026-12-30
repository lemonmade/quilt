# Developing services

Quilt doesn’t include a dedicated development server for services, but Rollup’s watch mode and Node’s `--watch` flag give you a fast, reloading local workflow.

## How a service is built

A Quilt service is a module that exports a [Hono](https://hono.dev) app as its default export. The server template created by [`@quilted/create`](/packages/create) starts with a single route:

```ts title="server.ts"
import {Hono} from 'hono';

const app = new Hono();

app.get('/', () => new Response('Hello, world!'));

export default app;
```

The template’s `rollup.config.js` uses `quiltServer()` from [`@quilted/rollup`](/packages/rollup) to bundle that module, and wraps it in a small Node.js HTTP server:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';

export default quiltServer();
```

By default, the output is written to `build/output`, using the name of your entry file. A `server.ts` entry produces `build/output/server.js`.

## Running a service locally

Run two processes side by side: one that rebuilds the service when its source changes, and one that restarts Node when the build output changes.

```bash
# Terminal 1: rebuild on every change
pnpm rollup --config ./rollup.config.js --watch

# Terminal 2: restart the server whenever the build changes
node --watch ./build/output/server.js
```

You may find it convenient to add these as scripts in your service’s `package.json`:

```json title="package.json"
{
  "scripts": {
    "build": "rollup --config ./rollup.config.js",
    "build.watch": "rollup --config ./rollup.config.js --watch",
    "start": "node --watch ./build/output/server.js"
  }
}
```

> [!NOTE]
> The default Node runtime starts the server with [`@hono/node-server`](https://github.com/honojs/node), which listens on port 3000 unless configured otherwise.

## Environment variables

Services read environment variables through the `quilt:module/env` magic module. With the default Node runtime, variables are read from `process.env` at runtime, and `Env.MODE` is inlined at build time:

```ts title="server.ts"
import {Hono} from 'hono';
import Env from 'quilt:module/env';

const app = new Hono();

app.get('/', (c) => c.json({mode: Env.MODE, greeting: Env.GREETING}));

export default app;
```

`quiltServer()` builds in `'production'` mode by default. You can change that, or inline specific variables from the build environment and `.env` files, with the `env` option:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';

export default quiltServer({
  env: {mode: 'development', inline: ['GREETING']},
});
```

## Testing

Because a service is just a Hono app, you can test it without starting a server by calling `app.request()` from [Vitest](https://vitest.dev):

```ts title="server.test.ts"
import {describe, it, expect} from 'vitest';

import app from './server.ts';

describe('server', () => {
  it('says hello', async () => {
    const response = await app.request('/');
    expect(await response.text()).toBe('Hello, world!');
  });
});
```

## Learn more

- [Services](../../projects/services/README.md) covers entry detection, output options, and runtimes.
- The [Node.js](../../deploy/node.md), [Cloudflare](../../deploy/cloudflare.md), and [Fly.io](../../deploy/fly.md) guides show how to deploy a built service.
