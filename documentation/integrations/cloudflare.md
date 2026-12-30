# Cloudflare Workers

Run Quilt apps and services on [Cloudflare Workers](https://workers.cloudflare.com) with `@quilted/cloudflare`, and use Workers features like bindings, KV, D1, and Queues from your Hono server.

Quilt's servers are [Hono](./hono.md) apps built on the standard `Request` and `Response` APIs, which is exactly what Workers run. `@quilted/cloudflare` provides Rollup runtime adaptors that bundle your server for the Workers runtime, plus a static-assets setup for apps.

This page covers writing code for Workers. For the `wrangler` configuration and deploy commands, see [Deploying to Cloudflare](../deploy/cloudflare.md).

## Install

```bash
pnpm add --save-dev @quilted/cloudflare wrangler @cloudflare/workers-types
```

## Configure the build

`@quilted/cloudflare/craft` exports two runtime adaptors. Pass them as the `runtime` option in your `rollup.config.js`.

For an **app** (server rendering plus browser assets), use `cloudflareWorkersApp()`:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';
import {cloudflareWorkersApp} from '@quilted/cloudflare/craft';

export default quiltApp({
  runtime: cloudflareWorkersApp(),
});
```

For a **service** (just a server), use `cloudflareWorkers()`:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';
import {cloudflareWorkers} from '@quilted/cloudflare/craft';

export default quiltServer({
  runtime: cloudflareWorkers(),
});
```

Each adaptor changes your build in a few ways:

- **The server entry exports your Hono app directly** (`export default app`), which Workers invoke as a module worker. On Node, Quilt would start an HTTP server instead.
- **Dependencies are resolved with the `worker` and `workerd` export conditions**, so packages pick their Workers-specific builds.
- **`cloudflare:workers` imports are left external** for the Workers runtime to provide.
- **For apps,** browser assets are written to `build/public/assets`, and a `build/public/_headers` file gives everything under `/assets/*` a long-lived, immutable `Cache-Control` header. Point Wrangler's static assets at `build/public` (see the [deploy guide](../deploy/cloudflare.md)), and drop the `serveStaticAppAssets()` route you'd use on Node.

To customize the generated `_headers` file, pass `assets.headers` to `cloudflareWorkersApp()`. It maps path patterns to lists of header lines:

```js title="rollup.config.js"
cloudflareWorkersApp({
  assets: {
    headers: {
      '/assets/*': ['Cache-Control: public, max-age=31536000, immutable'],
      '/*': ['X-Frame-Options: DENY'],
    },
  },
});
```

## Bindings and environment variables

On Workers, [bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/) (environment variables, secrets, KV, D1, R2, Queues, and so on) are passed with each request. Hono exposes them on `c.env`. Declare their types with Hono's `Bindings` generic:

```tsx title="server.tsx"
import {Hono} from 'hono';
import type {KVNamespace} from '@cloudflare/workers-types';
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

interface Env {
  API_TOKEN: string;
  CACHE: KVNamespace;
}

const app = new Hono<{Bindings: Env}>();
const assets = new BrowserAssets();

app.get('/api/visits', async (c) => {
  const visits = Number((await c.env.CACHE.get('visits')) ?? 0) + 1;
  await c.env.CACHE.put('visits', String(visits));
  return c.json({visits});
});

app.get('*', async (c) => {
  const request = c.req.raw;
  const {App} = await import('./App.tsx');

  return renderAppToHTMLResponse(<App />, {request, assets});
});

export default app;
```

To get bindings into your Preact app, read them in the Hono handler and pass what the app needs through your app context or [serialization](./drizzle-and-databases.md#pass-data-from-the-server-to-your-app). Never pass secrets to the app this way, because serialized data ends up in the HTML.

> [!WARNING]
> Quilt's `quilt:module/env` only contains values **inlined at build time** when you build for Workers. Read runtime secrets from `c.env`, not from `Env` or `process.env`.

The request's [`cf` object](https://developers.cloudflare.com/workers/runtime-apis/request/#incomingrequestcfproperties), which holds geolocation and other metadata, is available as `c.req.raw.cf`.

## Using other Workers event handlers

The default **Hono format** only handles `fetch`. To also export [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/), [Queue consumers](https://developers.cloudflare.com/queues/), or other handlers, switch to the **custom format**. Your entry file is then bundled as-is, so you can write the Workers module yourself:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';
import {cloudflareWorkers} from '@quilted/cloudflare/craft';

export default quiltServer({
  format: 'custom',
  runtime: cloudflareWorkers(),
});
```

```ts title="server.ts"
import {Hono} from 'hono';
import type {ScheduledController} from '@cloudflare/workers-types';

const app = new Hono();

app.get('/', (c) => c.text('Hello from Workers!'));

export default {
  fetch: app.fetch,
  async scheduled(controller: ScheduledController) {
    console.log('Cron fired at', controller.scheduledTime);
  },
};
```

For apps, set `server: {format: 'custom'}` in `quiltApp()` instead.

## Gotchas

- **`pnpm develop` runs on Node, not Workers.** Quilt's Vite dev server runs your Hono app inside Node, so `c.env` bindings and `c.req.raw.cf` don't exist there. Guard binding access, or test binding-dependent code against a production build with `pnpm build && pnpm exec wrangler dev`.
- **No Node built-ins by default.** Libraries that need Node APIs (`fs`, `net`, many database drivers) won't run on Workers unless you enable Cloudflare's [Node.js compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/) flag, and some won't run even then. Prefer Workers-native options like D1, KV, and `fetch`-based clients.
- **No module-scope request state.** A Worker isolate handles many requests. As with any Quilt server, create per-request objects (your `ServerAppContext`, query clients, GraphQL clients) inside the handler.

## Next steps

- Follow [Deploying to Cloudflare](../deploy/cloudflare.md) to configure `wrangler.toml` and ship.
- Query a D1 database from your app: [Databases and Drizzle](./drizzle-and-databases.md).
- Learn more about [Hono in Quilt](./hono.md).
