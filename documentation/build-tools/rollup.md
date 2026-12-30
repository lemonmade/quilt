# Rollup

Build Quilt apps, services, and packages for production with `@quilted/rollup`, and mix its plugins into a Rollup config of your own.

Quilt uses [Rollup](https://rollupjs.org) for production builds. `@quilted/rollup` takes care of most of the configuration: browser targets, asset manifests, server runtimes, TypeScript, JSX, CSS, and Quilt's magic modules. Each project type gets a function that returns ready-to-use Rollup options.

| Project        | Function         | Import from               | Default output                   |
| -------------- | ---------------- | ------------------------- | -------------------------------- |
| App            | `quiltApp()`     | `@quilted/rollup/app`     | `build/assets/`, `build/server/` |
| Service        | `quiltServer()`  | `@quilted/rollup/server`  | `build/output/`                  |
| Package        | `quiltPackage()` | `@quilted/rollup/package` | `build/esm/`, `build/esnext/`    |
| Browser module | `quiltModule()`  | `@quilted/rollup/module`  | `build/output/`                  |

The package build has its own detailed guide: [package builds](../projects/packages/builds.md). This page covers apps and services, and how to compose Quilt's plugins yourself.

## Install

```bash
pnpm add --save-dev rollup @quilted/rollup
```

`@quilted/rollup` works with Rollup 4. Add a `build` script to each project:

```json title="package.json"
{
  "scripts": {
    "build": "rollup --config ./rollup.config.js"
  }
}
```

## Apps

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp();
```

`quiltApp()` returns a promise for an array of Rollup configurations, which Rollup accepts as a config file's default export. Running `pnpm build` makes:

- **One browser build per browser group**, written to `build/assets/`. Quilt reads your [browserslist](https://github.com/browserslist/browserslist) config. With named environments, like the `defaults`, `modules`, and `evergreen` groups in the app templates, Quilt builds each one separately, and file names include the group, as in `browser.evergreen.[hash].js`. Builds for browsers that don't support ES modules use SystemJS.
- **An asset manifest per browser group**, written to `build/manifests/`. The server uses these to pick the right files for each request's `User-Agent`.
- **A server build**, written to `build/server/server.js`. By default, it's a Node server that listens on the `PORT` environment variable:

  ```bash
  PORT=3000 node ./build/server/server.js
  ```

- **Bundle size reports**, written to `build/reports/`.

Like [the dev server](./vite.md#what-the-dev-server-does), the build finds your files by convention: an `App` component, an optional `browser` entry, and an optional `server` entry that exports a Hono app. The server build wraps that Hono app in a small entry for your runtime, which for Node starts an HTTP server.

### App options

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  // Your main `App` component. Found automatically by default.
  app: './App.tsx',

  // Options for every browser build.
  assets: {
    minify: true,
    // The public URL your assets are served from. Defaults to `/assets/`.
    baseURL: '/assets/',
    // Where to write browser assets. Defaults to `build/assets`.
    directory: 'build/assets',
    // Inline imported images and other files smaller than this many bytes.
    inline: {limit: 4096},
  },

  browser: {
    entry: './browser.tsx',
  },

  server: {
    entry: './server.tsx',
    output: {
      // Bundle dependencies into the server output.
      bundle: true,
      minify: false,
    },
  },
});
```

Other options include:

- `browser.entries`, for extra browser entries like a separately loaded stylesheet. See [browser builds](../projects/apps/browser.md).
- `browser.module`, to customize the browser entry Quilt generates when you have no `browser.tsx`: `{hydrate: false}` renders instead of hydrating, and `selector` changes the root element (`#app` by default).
- `server: false`, to skip the server build, or `server: {format: 'custom'}`, to bundle a server entry that isn't a Hono app as-is.
- `serviceWorker: true`, to also build a service worker from a `sw` or `service-worker` file into `build/service-worker/`.
- `env`, `browser.env`, and `server.env`, to control the `quilt:module/env` magic module.
- `runtime`, to target a platform other than Node (see [below](#targeting-other-runtimes)).

### Serving assets from Node

The Node server doesn't serve your browser assets, since you may serve them from a CDN. To serve them from the same server, add `serveStaticAppAssets()` to your Hono app:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {serveStaticAppAssets} from '@quilted/quilt/hono/node';

const app = new Hono();

if (process.env.NODE_ENV === 'production') {
  app.all('/assets/*', serveStaticAppAssets(import.meta.url));
}

// ... the rest of your server

export default app;
```

Passing `import.meta.url` lets it find `build/assets/` relative to the built `build/server/server.js`. It serves files with a long-lived, `immutable` cache header. If you changed `assets.baseURL` or `assets.directory`, pass matching `base` and `directory` options.

### Targeting other runtimes

The `runtime` option adapts the server build for a platform. Each runtime decides the generated server entry, export conditions, and how environment variables are read.

```js title="rollup.config.js"
import {quiltApp, nodeAppServerRuntime} from '@quilted/rollup/app';

export default quiltApp({
  runtime: {
    server: nodeAppServerRuntime({port: 8080, host: '0.0.0.0'}),
  },
});
```

Runtimes for other platforms come from Quilt's integrations:

- [Cloudflare Workers](./cloudflare-vite-plugin.md#how-this-relates-to-quiltedcloudflare): `cloudflareWorkersApp()` from `@quilted/cloudflare/craft`.
- [Deno](./deno-and-other-runtimes.md): `deno()` from `@quilted/deno/craft`.

## Services

A service is a server with no browser code. Write a Hono app and export it by default:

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

The build writes to `build/output/`, and the output file is named after your entry. For example, `server.ts` builds to `build/output/server.js`. Quilt finds the entry in your `package.json` `main` or `exports['.']` field, or in a file named `index`, `server`, `service`, `backend`, `entry`, or `input`.

`quiltServer()` accepts these options:

- `entry`, the path to your server entry.
- `format`. Defaults to `'hono'`. With `'custom'`, your entry is bundled as-is instead of being wrapped in a runtime entry. Use this for a Worker with `scheduled()` or `queue()` handlers, for example.
- `output.directory`, `output.bundle`, `output.minify`, and `output.hash`, to control the output.
- `env`, to configure `quilt:module/env`.
- `graphql: false`, to skip the `.graphql` transform.
- `runtime`, for example `cloudflareWorkers()` from `@quilted/cloudflare/craft` or `deno()` from `@quilted/deno/craft`. The default is `nodeServerRuntime()` from `@quilted/rollup/server`.

### Bundling dependencies

By default, server builds bundle your `devDependencies` and leave `dependencies` and Node built-ins as imports, to be installed next to the output. Pass `bundle` to change this:

```js title="rollup.config.js"
import {quiltServer} from '@quilted/rollup/server';

export default quiltServer({
  output: {
    // `true` bundles everything except Node built-ins.
    // `false` leaves every dependency as an import.
    bundle: {
      dependencies: true,
      // Never bundle these, even though they're dependencies.
      exclude: ['sharp'],
    },
  },
});
```

For apps, use `server: {output: {bundle: ...}}`.

## Composing Quilt's Rollup plugins

`quiltApp()` is a convenience wrapper. The functions it uses are exported too, so you can assemble the builds yourself.

### Customize one build

`quiltAppBrowser()` and `quiltAppServer()` each return one Rollup configuration with a `plugins` array you can add to:

```js title="rollup.config.js"
import {quiltAppBrowser, quiltAppServer} from '@quilted/rollup/app';
import replace from '@rollup/plugin-replace';

const browser = await quiltAppBrowser();
const server = await quiltAppServer();

server.plugins.push(
  replace({
    preventAssignment: true,
    values: {__BUILD_TARGET__: JSON.stringify('server')},
  }),
);

export default [browser, server];
```

> [!WARNING]
> Keep browser builds **before** the server build. The server build reads `build/manifests/` to generate `quilt:module/assets`, so the browser build has to finish first. Rollup builds an array of configurations in order.

`quiltAppBrowser()` builds a single browser group: your browserslist `defaults`, unless you pass `assets: {targets: ...}`. Use `quiltApp()` if you want every group.

### Bring your own config

If you want full control of Rollup's options, use the plugin functions directly. `quiltAppBrowserPlugins()` and `quiltAppServerPlugins()` return the plugin lists without any output options:

```js title="rollup.config.js"
import {quiltAppServerPlugins} from '@quilted/rollup/app';

export default {
  plugins: [...(await quiltAppServerPlugins()), myCustomPlugin()],
  output: {
    dir: 'build/server',
    format: 'esm',
  },
};
```

These plugins set Rollup's `input` for you, based on your entry files.

### Use individual features

Each of Quilt's features is also a standalone Rollup plugin that you can use in any Rollup config. Vite runs Rollup plugins too, and `@quilted/vite` itself uses `graphql()`, `magicModuleEnv()`, and `asyncModules()` this way.

| Import                                | Plugin                                             | What it does                                                         |
| ------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------- |
| `@quilted/rollup/features/graphql`    | `graphql()`                                        | Turns `.graphql` and `.gql` imports into GraphQL documents           |
| `@quilted/rollup/features/env`        | `magicModuleEnv()`                                 | Provides `quilt:module/env`                                          |
| `@quilted/rollup/features/env`        | `replaceProcessEnv()`                              | Replaces `process.env.NODE_ENV` with the build's mode                |
| `@quilted/rollup/features/typescript` | `tsconfigAliases()`                                | Resolves `compilerOptions.paths` from your `tsconfig.json`           |
| `@quilted/rollup/features/node`       | `monorepoPackageAliases()`                         | Points workspace packages at their source files                      |
| `@quilted/rollup/features/async`      | `asyncModules()`                                   | Supports `AsyncModule` and `AsyncComponent` imports                  |
| `@quilted/rollup/features/assets`     | `assetManifest()`, `staticAssets()`, `rawAssets()` | Writes asset manifests, and handles imported images and `?raw` files |
| `@quilted/rollup/features/workers`    | `workers()`                                        | Builds web workers created with Quilt's worker helpers               |

`tsconfigAliases()` and `monorepoPackageAliases()` are async, so await them:

```js title="rollup.config.js"
import {graphql} from '@quilted/rollup/features/graphql';
import {magicModuleEnv} from '@quilted/rollup/features/env';
import {tsconfigAliases} from '@quilted/rollup/features/typescript';
import {monorepoPackageAliases} from '@quilted/rollup/features/node';

export default {
  input: './index.ts',
  plugins: [
    await tsconfigAliases(),
    await monorepoPackageAliases(),
    magicModuleEnv({mode: 'production'}),
    graphql(),
    // ...plus your own plugins for TypeScript, JSX, and so on
  ],
  output: {dir: 'build', format: 'esm'},
};
```

> [!NOTE]
> The plugins Quilt uses to compile TypeScript and JSX, and to process CSS, aren't exported individually. If you build your own config from feature plugins, add your own, such as [`@rollup/plugin-babel`](https://github.com/rollup/plugins/tree/master/packages/babel) or [`rollup-plugin-esbuild`](https://github.com/egoist/rollup-plugin-esbuild).

## Gotchas

- **Run Rollup from the app's directory.** The server build looks for asset manifests in `build/manifests/` relative to the current working directory. A `build` script run by `pnpm` from your project does this already.
- **Build order.** If you split the app build into several Rollup invocations, run the browser builds first, for the same reason.
- **Output is cleaned.** Each build empties its output directory first. With `quiltApp()`, only the first browser build cleans `build/assets/`, so the later groups don't delete each other's files.

## Next steps

- [Package builds](../projects/packages/builds.md)
- [Develop with Vite](./vite.md)
- [Deploy to Node](../deploy/node.md)
- [Deno and other runtimes](./deno-and-other-runtimes.md)
- [`@quilted/rollup` package](/packages/rollup)
