# App server builds

How Quilt finds, builds, and runs your app's Hono server, and how to customize or replace it.

[Server-side rendering](../../features/server-rendering.md) is a critical part of Quilt. Quilt’s APIs are designed to work on both the server and the browser, and every app gets a server that renders it. That server is a regular [Hono](../../integrations/hono.md) app: you write it in your app’s `server.tsx` file, and Quilt builds it for Node.js, [Cloudflare Workers](../../deploy/cloudflare.md), or another runtime.

## The server entry

The [app templates](../../getting-started.md#app-templates) include a `server.tsx` file. Its default export is a Hono app that renders your `App` component for every `GET` request, using `renderAppToHTMLResponse()` from `@quilted/quilt/server`:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

const app = new Hono();
const assets = new BrowserAssets();

app.get('*', async (c) => {
  const request = c.req.raw;

  // Load the app lazily, so routes that don't render it don't pay its cost.
  const {App} = await import('./App.tsx');

  const response = await renderAppToHTMLResponse(<App />, {
    request,
    assets,
  });

  return response;
});

export default app;
```

`quilt:module/assets` is a “magic module” that Quilt’s Vite and Rollup plugins create for you. Its `BrowserAssets` class knows which scripts and styles to include for each request, including choosing the right [browser build](./browser.md#browser-targets) for the user agent. See [server rendering](../../features/server-rendering.md) for all the rendering options, like setting response headers and customizing the HTML document.

Because the server is a Hono app, you can add any other routes and middleware you need, like API endpoints, before the catch-all rendering route:

```tsx title="server.tsx"
app.get('/api/ping', (c) => c.text('pong'));

app.get('*', async (c) => {
  // ...render your app
});
```

### How Quilt finds the server entry

Quilt looks for your server entry in this order:

1. The `server.entry` option you pass to `quiltApp()`.
2. The `server` condition of the `exports` field in your app’s `package.json`, either at the top level (`"exports": {"server": "./server.tsx"}`, which the templates use) or under `"."` (`"exports": {".": {"server": "./server.tsx"}}`).
3. A file named `server`, `service`, or `backend`, with a `.ts`, `.tsx`, `.mjs`, `.js`, or `.jsx` extension, in your app’s root directory.

### Apps without a server entry

If Quilt doesn’t find a server entry, it generates a minimal Hono server for you. The generated server renders your app’s `App` component with `renderAppToHTMLResponse()`. Quilt finds that component from the `app` option of `quiltApp()`, or from a file named `App`, `app`, or `index` in your app’s root directory. The component must be the module’s **default export**.

The generated server doesn’t serve your browser assets or handle any other routes. Most apps should add a `server.tsx` file as soon as they need any server customization.

## Building and running the server

When you run your app’s `build` script, `quiltApp()` from `@quilted/rollup/app` builds your server alongside your browser assets. By default, the server is built for Node.js and written to `build/server`, in a file named after your entry (so `server.tsx` becomes `build/server/server.js`). The generated Node.js server listens on the port and host from the `PORT` and `HOST` environment variables:

```bash
PORT=3000 node ./build/server/server.js
```

Code your server loads asynchronously, like the lazily-imported `App.tsx` above, is split into separate files in the same directory, with a content hash in their names. Rollup also writes a bundle size report to `build/reports/bundle-visualizer.server.html`.

The built Node.js server doesn’t serve your browser assets on its own. See [Serving browser assets](../../deploy/node.md#serving-browser-assets) to add that, and the [deployment guides](../../deploy/node.md) for running the server in production.

During development, you don’t need to build the server at all: the `quiltApp()` plugin from `@quilted/vite/app` runs your server entry inside Vite’s development server. See [developing apps](../../features/developing/apps.md).

## Customizing the server build

Pass a `server` object to `quiltApp()` to customize the server build:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  server: {
    entry: './my-server.tsx',
    output: {minify: true},
  },
});
```

The `server` object accepts these options:

| Option   | Description                                                                                                                                                                                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entry`  | The server entry module, relative to your app’s root directory.                                                                                                                                                                                                                   |
| `format` | `'hono'` (the default) expects your entry to export a Hono app, and wraps it in a server for your runtime. `'custom'` bundles your entry as-is, without that wrapper.                                                                                                             |
| `output` | `minify` (defaults to `false`), `hash` (`true`, `false`, or `'async-only'`, the default, which hashes only asynchronously-loaded files), `clean` (empties the output directory before building, defaults to `true`), and `bundle` (which dependencies to bundle into the server). |
| `assets` | `baseURL` and `inline` options for assets imported by server code. These default to the top-level `assets` option.                                                                                                                                                                |
| `env`    | Customizes the [environment variables](../../features/developing/apps.md#environment-variables) available to server code.                                                                                                                                                         |

### Writing a custom server

When `format` is `'custom'`, Quilt bundles your server entry as plain server-side code. This is useful when your runtime needs a different kind of entry, or when you want to start the server yourself:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  server: {format: 'custom'},
});
```

```tsx title="server.tsx"
import {Hono} from 'hono';
import {serve} from '@quilted/quilt/hono/node';
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

import {App} from './App.tsx';

const app = new Hono();
const assets = new BrowserAssets();

app.get('*', (c) =>
  renderAppToHTMLResponse(<App />, {request: c.req.raw, assets}),
);

serve({fetch: app.fetch, port: 8080});
```

### Building for other runtimes

The top-level `runtime` option of `quiltApp()` adapts your server (and where your assets are written) to a hosting platform. For example, [`@quilted/cloudflare`](/packages/cloudflare) provides a runtime that builds your server as a Cloudflare Worker:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';
import {cloudflareWorkersApp} from '@quilted/cloudflare/craft';

export default quiltApp({
  runtime: cloudflareWorkersApp(),
});
```

To customize the default Node.js server, like setting its port at build time or building CommonJS output, use `nodeAppServerRuntime()`, described in [Deploying to Node.js](../../deploy/node.md#customizing-the-node-server).

### Adding Rollup plugins to the server build

`quiltApp()` returns a promise for an array of Rollup configurations: one for each browser build, followed by the server build. To add plugins that only apply to the server, change the last configuration before exporting it:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

const configs = await quiltApp();
const serverConfig = configs.at(-1);

serverConfig.plugins.push(myServerOnlyPlugin());

export default configs;
```

> [!NOTE]
> If you enable the `serviceWorker` option of `quiltApp()`, its build comes after the server build in this array.

## Disabling the server build

If you won’t be using the server Quilt builds, pass `server: false` to `quiltApp()`:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  server: false,
});
```

Server-side rendering is an important performance optimization for most applications, and you lose many of the features that make Quilt great by turning it off, like [preloading async assets](../../features/async.md), [HTTP headers and status codes](../../features/http.md), and setting details of the [HTML document](../../features/html.md) in the initial response. Without a server, you’ll also need another way to serve an HTML document that loads your browser assets.
