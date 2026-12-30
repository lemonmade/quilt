# Services

A Quilt service is a [Hono](https://hono.dev) app that Rollup bundles into a single, fast-starting server for Node.js, Cloudflare Workers, Deno, or any other runtime you adapt it to.

## Creating a service

Create a new service with [`@quilted/create`](/packages/create):

```bash
pnpm create @quilted server
```

The server template contains just a few files:

| File               | Purpose                                                                |
| ------------------ | ---------------------------------------------------------------------- |
| `server.ts`        | The service’s entry, which exports a Hono app as its default export.   |
| `rollup.config.js` | Builds the service with `quiltServer()` from `@quilted/rollup/server`. |
| `tsconfig.json`    | Extends `@quilted/typescript/tsconfig.project.json`.                   |
| `package.json`     | Declares the `build` script and a `browserslist` of `current node`.    |

```ts title="server.ts"
import {Hono} from 'hono';

const app = new Hono();

app.get('/', () => new Response('Hello, world!'));

export default app;
```

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';

export default quiltServer();
```

Run `pnpm build` to bundle the service. See [developing services](../../features/developing/services.md) for a local workflow that rebuilds and restarts the server as you edit.

## The service entry

Your entry module must export a Hono app as its default export. Quilt then wraps it in a small runtime-specific entry — for example, one that starts a Node.js HTTP server.

If you don’t pass an `entry` option, Quilt looks for the entry in this order:

1. The `main` field of the service’s `package.json`.
2. The `"."` entry of its `exports` field.
3. A file named `index`, `server`, `service`, `backend`, `entry`, or `input` in the service’s root directory, with a `.ts`, `.tsx`, `.mjs`, `.js`, or `.jsx` extension.

> [!TIP]
> If your `package.json` has a `main` field, make sure it points at your source entry (like `./server.ts`), or pass an explicit `entry` option. Otherwise, Quilt will try to build whatever file `main` references.

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';

export default quiltServer({entry: './api.ts'});
```

If your entry doesn’t export a Hono app, set `format: 'custom'`. Quilt will bundle the entry as-is, without adding a runtime wrapper, so your code is responsible for starting its own server.

## Build options

`quiltServer()` accepts these options:

| Option    | Description                                                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `entry`   | The source module for the service.                                                                                                           |
| `format`  | `'hono'` (the default) wraps the entry’s default export for the target runtime; `'custom'` bundles the entry as-is.                          |
| `env`     | Environment variable options for the `quilt:module/env` magic module, such as `mode` (defaults to `'production'`) and `inline`.              |
| `graphql` | Whether to transform `.graphql` files. Defaults to `true`.                                                                                   |
| `output`  | Output options: `directory` (defaults to `build/output`), `minify` (defaults to `false`), `hash` (defaults to `'async-only'`), and `bundle`. |
| `runtime` | Adapts the service to a specific runtime. Defaults to the Node.js runtime.                                                                   |

The output file is named after your entry, so a `server.ts` entry is built to `build/output/server.js`. Rollup also writes a bundle size report to `build/reports/bundle-visualizer.html`.

## Runtimes

The `runtime` option controls how your Hono app is turned into a runnable server, and which environment variables are available at runtime.

### Node.js

The default runtime, `nodeServerRuntime()`, starts a Node.js server using `@hono/node-server`, reads environment variables from `process.env`, and shuts down cleanly on `SIGINT` and `SIGTERM`. You can import it to customize the output module format:

```js title="rollup.config.js"
import {quiltServer, nodeServerRuntime} from '@quilted/rollup/server';

export default quiltServer({
  runtime: nodeServerRuntime({format: 'commonjs'}),
});
```

Run the built server with Node:

```bash
node ./build/output/server.js
```

See [deploying to Node.js](../../deploy/node.md) and [deploying to Fly.io](../../deploy/fly.md) for more.

### Cloudflare Workers

[`@quilted/cloudflare`](/packages/cloudflare) provides a runtime that exports your Hono app as a Cloudflare Worker:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';
import {cloudflareWorkers} from '@quilted/cloudflare/craft';

export default quiltServer({
  runtime: cloudflareWorkers(),
});
```

See [deploying to Cloudflare](../../deploy/cloudflare.md) for the full setup.

### Deno

[`@quilted/deno`](/packages/deno) provides a runtime that serves your app with `Deno.serve()`, reading environment variables from `Deno.env`:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';
import {deno} from '@quilted/deno/craft';

export default quiltServer({
  runtime: deno({port: 8080}),
});
```

If you don’t provide a `port`, the server uses the `PORT` environment variable, falling back to `8080`.

## Services and apps

A Quilt [app](../apps/README.md) already includes a server — its `server.tsx` is a Hono app too, built by `quiltApp()` from `@quilted/rollup/app` alongside your browser assets. You only need a separate service when you want backend code that is deployed independently of any app, like a standalone API.
