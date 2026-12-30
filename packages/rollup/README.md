# `@quilted/rollup`

Production Rollup builds for Quilt apps, services, and packages: one function call per project, with fast, small output and no hand-written plugin list.

## Installation

```bash
# npm
npm install rollup @quilted/rollup --save-dev
# pnpm
pnpm add --save-dev rollup @quilted/rollup
# yarn
yarn add rollup @quilted/rollup --dev
```

`@quilted/rollup` works with Rollup 4. Projects made with `pnpm create @quilted` already include it, along with a `rollup.config.js` and a `build` script:

```json
{
  "scripts": {
    "build": "rollup --config ./rollup.config.js"
  }
}
```

## Usage

Each project type has its own entry point, which returns ready-to-use Rollup options:

| Project        | Function         | Import from               | Default output                   |
| -------------- | ---------------- | ------------------------- | -------------------------------- |
| App            | `quiltApp()`     | `@quilted/rollup/app`     | `build/assets/`, `build/server/` |
| Service        | `quiltServer()`  | `@quilted/rollup/server`  | `build/output/`                  |
| Package        | `quiltPackage()` | `@quilted/rollup/package` | `build/esm/`, `build/esnext/`    |
| Browser module | `quiltModule()`  | `@quilted/rollup/module`  | `build/output/`                  |

### Apps

```js
// rollup.config.js
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp();
```

This builds one bundle per browser group in your browserslist config, an asset manifest for each, and a Node server at `build/server/server.js`. Quilt finds your `App` component and optional `browser` and `server` entries by convention, and every option is optional:

```js
import {quiltApp, nodeAppServerRuntime} from '@quilted/rollup/app';

export default quiltApp({
  app: './App.tsx',
  assets: {baseURL: '/assets/', inline: {limit: 4096}},
  server: {entry: './server.tsx', output: {bundle: true}},
  runtime: {server: nodeAppServerRuntime({port: 8080})},
});
```

### Services and packages

```js
// rollup.config.js for a Hono service
import {quiltServer} from '@quilted/rollup/server';

export default quiltServer();
```

```js
// rollup.config.js for a published package
import {quiltPackage} from '@quilted/rollup/package';

export default quiltPackage();
```

### Other runtimes

The `runtime` option changes the generated server entry, export conditions, and environment variables for a platform. Runtimes for Cloudflare Workers and Deno come from [`@quilted/cloudflare`](../../integrations/cloudflare/README.md) and [`@quilted/deno`](../../integrations/deno/README.md).

### Composing your own config

The pieces `quiltApp()` uses are exported too. `quiltAppBrowser()` and `quiltAppServer()` return one Rollup config each, and `quiltAppBrowserPlugins()` and `quiltAppServerPlugins()` return only the plugin lists. Individual features are available as standalone Rollup plugins:

| Import                                | Plugins                                            |
| ------------------------------------- | -------------------------------------------------- |
| `@quilted/rollup/features/graphql`    | `graphql()`                                        |
| `@quilted/rollup/features/env`        | `magicModuleEnv()`, `replaceProcessEnv()`          |
| `@quilted/rollup/features/typescript` | `tsconfigAliases()`                                |
| `@quilted/rollup/features/node`       | `monorepoPackageAliases()`                         |
| `@quilted/rollup/features/async`      | `asyncModules()`                                   |
| `@quilted/rollup/features/assets`     | `assetManifest()`, `staticAssets()`, `rawAssets()` |
| `@quilted/rollup/features/workers`    | `workers()`                                        |

## Learn more

- [Rollup guide](../../documentation/build-tools/rollup.md)
- [Package builds](../../documentation/projects/packages/builds.md)
- [Deno and other runtimes](../../documentation/build-tools/deno-and-other-runtimes.md)
