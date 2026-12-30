# `@quilted/cloudflare`

Small Rollup runtimes that build Quilt apps and services for Cloudflare Workers, with your Hono app as the Worker and browser assets ready for Workers Static Assets.

## Installation

```bash
# npm
npm install @quilted/cloudflare wrangler --save-dev
# pnpm
pnpm add --save-dev @quilted/cloudflare wrangler
# yarn
yarn add @quilted/cloudflare wrangler --dev
```

Your project also needs [`@quilted/rollup`](../../packages/rollup/README.md), which the Quilt templates already include. To type your bindings, add [`@cloudflare/workers-types`](https://www.npmjs.com/package/@cloudflare/workers-types) as well.

## Usage

Everything lives in `@quilted/cloudflare/craft`; the package root exports nothing. Pass one of its runtimes as the `runtime` option of your Rollup build.

### Apps: `cloudflareWorkersApp()`

```js
// rollup.config.js
import {quiltApp} from '@quilted/rollup/app';
import {cloudflareWorkersApp} from '@quilted/cloudflare/craft';

export default quiltApp({
  runtime: cloudflareWorkersApp(),
});
```

The server build exports your Hono app as the Worker, at `build/server/server.js`. Browser assets are written to `build/public/assets/`, along with a `build/public/_headers` file that gives everything under `/assets/*` a long-lived, immutable `Cache-Control` header. Point Wrangler at both:

```jsonc
// wrangler.jsonc
{
  "name": "my-quilt-app",
  "main": "./build/server/server.js",
  "compatibility_date": "2026-12-01",
  "assets": {"directory": "./build/public"},
}
```

To customize the `_headers` file, pass `assets.headers`, which maps path patterns to lists of header lines:

```js
cloudflareWorkersApp({
  assets: {
    headers: {
      '/assets/*': ['Cache-Control: public, max-age=31536000, immutable'],
      '/*': ['X-Frame-Options: DENY'],
    },
  },
});
```

### Services: `cloudflareWorkers()`

```js
// rollup.config.js
import {quiltServer} from '@quilted/rollup/server';
import {cloudflareWorkers} from '@quilted/cloudflare/craft';

export default quiltServer({
  runtime: cloudflareWorkers(),
});
```

The output at `build/output/` exports your Hono app as the Worker. Both runtimes resolve dependencies with the `worker` and `workerd` export conditions, and leave `cloudflare:workers` imports for the runtime to provide. As with other Quilt server builds, production `dependencies` stay as imports unless you set `output.bundle` (`server.output.bundle` for apps); Wrangler bundles them when it deploys.

### Other Workers handlers

The default format only handles `fetch`. To export [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/), [Queue consumers](https://developers.cloudflare.com/queues/), or other handlers, set `format: 'custom'` (or `server: {format: 'custom'}` for apps), and your entry is bundled as-is:

```ts
// server.ts
import {Hono} from 'hono';

const app = new Hono();
app.get('/', (c) => c.text('Hello from Workers!'));

export default {
  fetch: app.fetch,
  async scheduled(controller) {
    console.log('Cron fired at', controller.scheduledTime);
  },
};
```

### Bindings

Bindings like KV, D1, and secrets arrive with each request on Hono’s `c.env`, and the request’s `cf` object is on `c.req.raw.cf`. When you build for Workers, `quilt:module/env` only contains values inlined at build time, so read runtime secrets from `c.env`. Local development runs your server in Node through [`@quilted/vite`](../../packages/vite/README.md), where bindings don’t exist; test them with `pnpm build && pnpm exec wrangler dev`.

## Learn more

- [Cloudflare Workers integration](../../documentation/integrations/cloudflare.md)
- [Deploying to Cloudflare](../../documentation/deploy/cloudflare.md)
- [Cloudflare’s Vite plugin](../../documentation/build-tools/cloudflare-vite-plugin.md), for a setup where Vite also handles the production build
