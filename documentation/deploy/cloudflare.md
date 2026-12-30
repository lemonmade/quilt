# Deploying to Cloudflare

Build a Quilt app or service for Cloudflare Workers with `@quilted/cloudflare`, then configure Wrangler and deploy it.

Quilt is a great fit for [Cloudflare Workers](https://workers.cloudflare.com): its servers are [Hono](../integrations/hono.md) apps built on the standard `Request` and `Response` APIs, which is exactly what Workers run. This guide covers the build configuration and the [Wrangler](https://developers.cloudflare.com/workers/wrangler/) setup you need to deploy. For writing Workers-specific code, like reading bindings, see the [Cloudflare integration guide](../integrations/cloudflare.md).

> [!TIP]
> This guide uses Quilt's normal Rollup build, adapted for Workers. If you'd rather use Cloudflare's own Vite plugin for both development and production builds, see [Cloudflare's Vite plugin](../build-tools/cloudflare-vite-plugin.md).

## Install the dependencies

Install `@quilted/cloudflare` and Wrangler as development dependencies of your app or service:

```bash
pnpm add --save-dev @quilted/cloudflare wrangler
```

## Deploying an app

### Configure the build

Pass `cloudflareWorkersApp()` from `@quilted/cloudflare/craft` as the `runtime` option of `quiltApp()`:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';
import {cloudflareWorkersApp} from '@quilted/cloudflare/craft';

export default quiltApp({
  runtime: cloudflareWorkersApp(),
});
```

With this runtime, `pnpm build` produces:

- `build/server/server.js`: your [server entry](../projects/apps/server.md), with your Hono app as its default export, which is the module format Workers expect. The file is named after your server entry, so `server.tsx` becomes `server.js`.
- `build/public/assets/`: your browser assets. They are placed under `build/public` so that their path inside that directory matches the `/assets/` URL they are served from.
- `build/public/_headers`: a [headers file](https://developers.cloudflare.com/workers/static-assets/headers/) that gives everything under `/assets/*` a long-lived, immutable `Cache-Control` header. You can customize it with the `assets.headers` option, described in the [integration guide](../integrations/cloudflare.md#configure-the-build).

You don't need the `serveStaticAppAssets()` route that a [Node.js deployment](./node.md) uses, because Cloudflare serves the static assets for you.

### Configure Wrangler

Create a Wrangler configuration file in your app's directory. Point `main` at the built server, and `assets.directory` at the `build/public` directory:

```jsonc title="wrangler.jsonc"
{
  "name": "my-quilt-app",
  "main": "./build/server/server.js",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./build/public",
  },
}
```

Requests that match a file in `build/public` are served directly by [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/). Every other request runs your Worker, which server-renders your app.

If you prefer TOML, the equivalent `wrangler.toml` is:

```toml title="wrangler.toml"
name = "my-quilt-app"
main = "./build/server/server.js"
compatibility_date = "2026-12-01"

[assets]
directory = "./build/public"
```

### Deploy

Build your app, then deploy it with Wrangler:

```bash
pnpm build
pnpm exec wrangler deploy
```

To check the production build locally in the Workers runtime before you deploy, run `pnpm build && pnpm exec wrangler dev`.

## Deploying a service

### Configure the build

Pass `cloudflareWorkers()` from `@quilted/cloudflare/craft` as the `runtime` option of `quiltServer()`:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';
import {cloudflareWorkers} from '@quilted/cloudflare/craft';

export default quiltServer({
  runtime: cloudflareWorkers(),
});
```

Your service's entry must have a Hono app as its default export. Quilt re-exports that app as the Worker's default export. If you need other Workers handlers, like `scheduled` or `queue`, use the custom format described in the [integration guide](../integrations/cloudflare.md#using-other-workers-event-handlers).

`pnpm build` writes the Worker to `build/output`, named after your entry file. A `server.ts` entry is built to `build/output/server.js`.

### Configure Wrangler

Point `main` at the built file:

```jsonc title="wrangler.jsonc"
{
  "name": "my-quilt-service",
  "main": "./build/output/server.js",
  "compatibility_date": "2026-12-01",
}
```

### Deploy

```bash
pnpm build
pnpm exec wrangler deploy
```

## Things to keep in mind

- **Set a `compatibility_date`.** Wrangler requires one. Use the date you start your project, and update it when you want newer runtime behavior.
- **Bindings come from Wrangler.** Declare KV namespaces, D1 databases, secrets, and other bindings in your Wrangler configuration, then read them from `c.env` in your Hono handlers. See [bindings and environment variables](../integrations/cloudflare.md#bindings-and-environment-variables).
- **Node.js APIs need a compatibility flag.** If your server code or its dependencies import Node.js built-ins, add `"compatibility_flags": ["nodejs_compat"]` to your Wrangler configuration. See Cloudflare's [Node.js compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/) docs.
- **`pnpm develop` runs on Node.js.** Quilt's Vite development server doesn't run inside the Workers runtime, so bindings aren't available there. Use `wrangler dev` against a production build to test Workers-specific code.
