# Deploying to Node.js

Run a Quilt app or service as a Node.js server, which is what Quilt's builds produce by default.

Quilt builds servers for Node.js unless you choose another runtime, so you don't need any extra build configuration to deploy to a Node.js host. This guide covers what the build produces, how to serve your browser assets, and how to customize the generated server.

## Deploying a server-rendered app

When you run your app's `build` script, Rollup builds your [app server](../projects/apps/server.md) into `build/server/server.js` and your browser assets into `build/assets`. The server listens on the port and host from the `PORT` and `HOST` environment variables:

```bash
pnpm build
PORT=3000 node ./build/server/server.js
```

The app templates include this as the `start` script, so you can also run `PORT=3000 pnpm start`.

### Serving browser assets

The built server doesn't serve your browser assets automatically, because assets can be served in many different ways, including from a CDN separate from your application server. To serve them from the same Node.js server, add the `serveStaticAppAssets()` middleware from `@quilted/quilt/hono/node` to your server entry:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {serveStaticAppAssets} from '@quilted/quilt/hono/node';
import {BrowserAssets} from 'quilt:module/assets';

const app = new Hono();
const assets = new BrowserAssets();

if (process.env.NODE_ENV === 'production') {
  app.all('/assets/*', serveStaticAppAssets(import.meta.url));
}

// ...your rendering handler

export default app;
```

`serveStaticAppAssets(import.meta.url)` serves files from the `../assets` directory relative to the built server file (that is, `build/assets`) under the `/assets/` path, with a long-lived, immutable `Cache-Control` header. The `process.env.NODE_ENV` check skips it during development, where Vite serves your assets instead.

If you change where Quilt puts your assets, pass the same details to `serveStaticAppAssets()`:

- `directory`: the assets directory, relative to the built server file (or an absolute path). Defaults to `'../assets'`.
- `base`: the URL path the assets are served from. Defaults to `'/assets/'`. Make sure it matches the `assets.baseURL` option you pass to `quiltApp()`, and the path pattern you pass to `app.all()`.

```tsx title="server.tsx"
app.all('/static/*', serveStaticAppAssets(import.meta.url, {base: '/static/'}));
```

### Customizing the Node server

By default, the generated server reads its port and host from the environment. To set them at build time, or to output CommonJS instead of ES modules, pass `nodeAppServerRuntime()` as the server runtime:

```js title="rollup.config.js"
import {quiltApp, nodeAppServerRuntime} from '@quilted/rollup/app';

export default quiltApp({
  runtime: {
    server: nodeAppServerRuntime({port: 8080, host: '0.0.0.0'}),
  },
});
```

`nodeAppServerRuntime()` accepts `port`, `host`, and `format` (`'module'` by default, or `'commonjs'`).

### Bundling dependencies

Quilt bundles the packages listed in your `devDependencies` into the server build, but leaves packages in `dependencies` as external imports. The templates list every package as a development dependency, so the built server is self-contained and you only need to copy the `build` directory to your server.

If you do list packages in `dependencies`, either install them on the machine that runs your server, or bundle them with the `server.output.bundle` option:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  server: {
    output: {bundle: true},
  },
});
```

## Deploying a service

A [service](../projects/services/README.md) built with `quiltServer()` from `@quilted/rollup/server` is written to `build/output`, and named after your entry file. A `server.ts` entry is built to `build/output/server.js`:

```bash
pnpm build
node ./build/output/server.js
```

> [!WARNING]
> The Node.js server that Quilt generates for a service listens on port `3000`, the default for Hono's Node.js adapter. It doesn't read the `PORT` environment variable.

If you need to choose the port at runtime, build your entry with the `'custom'` format, and start the server yourself with `serve()` from `@quilted/quilt/hono/node`:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';

export default quiltServer({format: 'custom'});
```

```ts title="server.ts"
import {Hono} from 'hono';
import {serve} from '@quilted/quilt/hono/node';

const app = new Hono();

app.get('/', (c) => c.text('Hello, world!'));

serve({
  fetch: app.fetch,
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
});
```

## Next steps

- Deploy to a container host with the [Fly.io guide](./fly.md).
- Learn how the [app server](../projects/apps/server.md) is built and customized.
