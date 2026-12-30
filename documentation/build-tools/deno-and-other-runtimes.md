# Deno and other runtimes

Build Quilt apps and services for Node, Deno, or any other JavaScript runtime by choosing a server runtime in your Rollup config.

Quilt servers are [Hono](https://hono.dev) apps, and Hono runs almost anywhere. What changes between platforms is the small entry file that starts the server, the [export conditions](https://nodejs.org/api/packages.html#conditional-exports) used to resolve dependencies, and how environment variables are read. In [`@quilted/rollup`](./rollup.md), the `runtime` option controls all three.

| Runtime            | Package               | Function                                                                         |
| ------------------ | --------------------- | -------------------------------------------------------------------------------- |
| Node (default)     | `@quilted/rollup`     | `nodeAppServerRuntime()` (apps), `nodeServerRuntime()` (services)                |
| Deno               | `@quilted/deno`       | `deno()` from `@quilted/deno/craft`                                              |
| Cloudflare Workers | `@quilted/cloudflare` | `cloudflareWorkersApp()`, `cloudflareWorkers()` from `@quilted/cloudflare/craft` |

Cloudflare has its own guide: [Cloudflare's Vite plugin](./cloudflare-vite-plugin.md), which also covers the [`@quilted/cloudflare` Rollup route](./cloudflare-vite-plugin.md#how-this-relates-to-quiltedcloudflare).

Local development always uses [`@quilted/vite`](./vite.md), which runs your server in Node whatever runtime you build for. Keep that in mind if you use runtime-specific APIs (see [Deno-only APIs](#deno-only-apis)).

## Node

Node is the default, so the configs from the templates already target it.

### Apps

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp();
```

The build writes `build/server/server.js`, which starts an HTTP server with [`@hono/node-server`](https://github.com/honojs/node-server). It listens on the `PORT` and `HOST` environment variables:

```bash
pnpm build
PORT=3000 node ./build/server/server.js
```

To set the port, host, or module format at build time, pass `nodeAppServerRuntime()`:

```js title="rollup.config.js"
import {quiltApp, nodeAppServerRuntime} from '@quilted/rollup/app';

export default quiltApp({
  runtime: {
    server: nodeAppServerRuntime({
      port: 8080,
      host: '0.0.0.0',
      // `'module'` (the default) or `'commonjs'`
      format: 'module',
    }),
  },
});
```

`quilt:module/env` reads from `process.env` at runtime on Node. To serve your browser assets from the same server, see [serving assets from Node](./rollup.md#serving-assets-from-node). For deployment walkthroughs, see [deploying to Node](../deploy/node.md) and [deploying to Fly.io](../deploy/fly.md).

### Services

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';

export default quiltServer();
```

The build writes `build/output/<entry>.js`, named after your entry file, and resolves dependencies with the `node` export condition.

> [!WARNING]
> The generated Node entry for services currently calls `serve(app)` without a port, so it always listens on `@hono/node-server`'s default port, `3000`. It ignores both the `PORT` environment variable and the `port` and `host` options of `nodeServerRuntime()`. If you need another port, build with `format: 'custom'` and start the server yourself:
>
> ```ts title="server.ts"
> import {Hono} from 'hono';
> import {serve} from '@quilted/quilt/hono/node';
>
> const app = new Hono();
>
> app.get('/', (c) => c.text('Hello, world!'));
>
> serve({
>   fetch: app.fetch,
>   port: Number.parseInt(process.env.PORT ?? '3000', 10),
> });
> ```
>
> ```js title="rollup.config.js"
> import {quiltServer} from '@quilted/rollup/server';
>
> export default quiltServer({format: 'custom'});
> ```

## Deno

The `@quilted/deno` integration builds your server for [Deno](https://deno.com), using [`Deno.serve()`](https://docs.deno.com/api/deno/~/Deno.serve).

```bash
pnpm add --save-dev @quilted/deno
```

### Services

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';
import {deno} from '@quilted/deno/craft';

export default quiltServer({
  runtime: deno(),
  output: {bundle: true},
});
```

```bash
pnpm build
deno run --allow-net --allow-env ./build/output/server.js
```

### Apps

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';
import {deno} from '@quilted/deno/craft';

export default quiltApp({
  runtime: {server: deno({})},
  server: {output: {bundle: true}},
});
```

```bash
pnpm build
deno run --allow-net --allow-env ./build/server/server.js
```

### Options

`deno()` takes an options object. Pass `{}` for the defaults:

- `port`: the port to listen on. Defaults to the `PORT` environment variable, or `8080`.
- `host`: the hostname to listen on. Defaults to Deno's default.

```js
deno({port: 8000, host: '127.0.0.1'});
```

`quilt:module/env` reads from `Deno.env.toObject()` at runtime, which needs `--allow-env`.

### Bundling

By default, Quilt's server builds bundle your `devDependencies` and leave `dependencies` as bare imports, like `import {Hono} from 'hono'`. Deno can resolve those from a `node_modules` directory next to a `package.json`. Setting `bundle: true`, as the examples above do, inlines every dependency instead, so the output runs on its own. Node built-ins stay as `node:` imports, which Deno supports.

### Serving browser assets

Like the Node server, the Deno server doesn't serve your app's browser assets. Hono's [`serveStatic()` for Deno](https://hono.dev/docs/getting-started/deno#serve-static-files) can, but it uses the `Deno` global as soon as it's imported, which breaks the Node-based dev server. Load it only when running on Deno:

```tsx title="server.tsx"
import {Hono} from 'hono';

const app = new Hono();

if ('Deno' in globalThis) {
  const {serveStatic} = await import('hono/deno');
  app.use('/assets/*', serveStatic({root: './build'}));
}

// ... your render route

export default app;
```

The `root` is relative to the directory you run `deno` from. This example assumes you run it from the app's directory, so `/assets/browser.abc123.js` is served from `./build/assets/browser.abc123.js`. Reading files needs `--allow-read`.

### Deno-only APIs

During development, `@quilted/vite` runs your server in Node, so APIs that only exist in Deno aren't available there. Check for them before using them, as in the asset example above, or keep them in modules your server only loads in production.

## Other runtimes

A runtime is a plain object, so you can write your own for any platform that can run a Hono app. The `ServerRuntime` type exported from `@quilted/rollup` describes it:

- `hono()` returns the **source code** of the server entry. It should import your Hono app from the `quilt:module/hono` magic module and start a server with it.
- `env` is a JavaScript expression that evaluates to an object of environment variables at runtime. `quilt:module/env` reads from it.
- `resolve.exportConditions` adds export conditions for resolving dependencies.
- `output` sets the output `directory`, `format`, `bundle`, and other Rollup `options`.

For example, this sketch targets [Bun](https://bun.sh), which starts a server from a default export with a `fetch()` method:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';

/** @type {import('@quilted/rollup').ServerRuntime} */
const bun = {
  env: 'Bun.env',
  resolve: {exportConditions: ['bun']},
  hono() {
    return `
      import app from 'quilt:module/hono';

      export default {
        port: Number.parseInt(Bun.env.PORT ?? '3000', 10),
        fetch: app.fetch,
      };
    `;
  },
};

export default quiltServer({runtime: bun, output: {bundle: true}});
```

For an app, pass the same object as `runtime: {server: bun}` to `quiltApp()`.

If your platform can't run a generated entry, set `format: 'custom'` on `quiltServer()`, or `server: {format: 'custom'}` on `quiltApp()`. Quilt then bundles your server file as-is, and you write the platform's entry code yourself.

## Next steps

- [Build with Rollup](./rollup.md)
- [Cloudflare's Vite plugin](./cloudflare-vite-plugin.md)
- [Using Hono](../integrations/hono.md)
- [`@quilted/deno` package](/packages/deno)
