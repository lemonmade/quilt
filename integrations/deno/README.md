# `@quilted/deno`

A small Rollup runtime that builds Quilt apps and services to run on [Deno](https://deno.com), serving your Hono app with `Deno.serve()`.

## Installation

```bash
# npm
npm install @quilted/deno --save-dev
# pnpm
pnpm add --save-dev @quilted/deno
# yarn
yarn add @quilted/deno --dev
```

Your project also needs [`@quilted/rollup`](../../packages/rollup/README.md), which the Quilt templates already include.

## Usage

Import `deno()` from `@quilted/deno/craft` and pass it as the `runtime` for your Rollup build. The package root exports nothing.

For a service:

```js
// rollup.config.js
import {quiltServer} from '@quilted/rollup/server';
import {deno} from '@quilted/deno/craft';

export default quiltServer({
  runtime: deno(),
  output: {bundle: true},
});
```

```bash
deno run --allow-net --allow-env ./build/output/server.js
```

For an app, pass it as the server runtime:

```js
// rollup.config.js
import {quiltApp} from '@quilted/rollup/app';
import {deno} from '@quilted/deno/craft';

export default quiltApp({
  runtime: {server: deno()},
  server: {output: {bundle: true}},
});
```

```bash
deno run --allow-net --allow-env ./build/server/server.js
```

Call `deno()` with no arguments for the defaults, or set:

- `port`: the port to listen on. Defaults to the `PORT` environment variable, or `8080`.
- `host`: the hostname to listen on. Defaults to Deno’s default.

```js
deno({port: 8000, host: '127.0.0.1'});
```

At runtime, `quilt:module/env` reads from `Deno.env.toObject()`, which is why the server needs `--allow-env`.

Local development still runs through [`@quilted/vite`](../../packages/vite/README.md) in Node, so guard any Deno-only APIs with a check like `'Deno' in globalThis`.

## Learn more

- [Deno and other runtimes](../../documentation/build-tools/deno-and-other-runtimes.md)
- [Rollup guide](../../documentation/build-tools/rollup.md)
