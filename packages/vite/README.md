# `@quilted/vite`

Vite plugins for developing Quilt apps and packages, with fast server rendering, hot reloading, and Quilt’s magic modules in the dev server and Vitest.

## Installation

```bash
# npm
npm install vite @quilted/vite --save-dev
# pnpm
pnpm add --save-dev vite @quilted/vite
# yarn
yarn add vite @quilted/vite --dev
```

`@quilted/vite` supports Vite 5 through 8 and Vitest 1 through 4. Projects made with `pnpm create @quilted` already include it, along with a `vite.config.ts`.

## Usage

The package has two entry points, one per project type. Both functions are async, and you can put the promise they return straight into Vite’s `plugins` array.

### Apps

```ts
// vite.config.ts
import {defineConfig} from 'vite';
import {quiltApp} from '@quilted/vite/app';

export default defineConfig({
  plugins: [quiltApp()],
});
```

`quiltApp()` runs your app’s Hono server for every page request, renders your `App` component on the server, and hydrates it in the browser with [Prefresh](https://github.com/preactjs/prefresh) hot reloading. It also provides the `quilt:module/*` magic modules, and supports `.graphql` imports, async modules, and web workers.

It is built for the dev server and for Vitest. Use [`@quilted/rollup`](../rollup/README.md) for production builds.

Every option is optional:

```ts
quiltApp({
  // The directory containing your app. Defaults to the current directory.
  root: new URL('.', import.meta.url),
  // Your main `App` component. Found automatically by default.
  app: './App.tsx',
  browser: {entry: './browser.tsx'},
  server: {entry: './server.tsx'},
  // Configures the `quilt:module/env` magic module.
  env: {inline: ['PUBLIC_API_URL']},
  // Set to `false` to skip the `.graphql` transform.
  graphql: true,
});
```

### Packages

```ts
// vite.config.ts
import {defineConfig} from 'vite';
import {quiltPackage} from '@quilted/vite/package';

export default defineConfig({
  plugins: [quiltPackage()],
});
```

`quiltPackage()` sets up Preact JSX, tsconfig path aliases, workspace packages resolved from source, and `.graphql` imports. It accepts `root`, `react`, and `graphql` options. This is mostly useful for running a package’s tests with [Vitest](https://vitest.dev).

## Learn more

- [Vite guide](../../documentation/build-tools/vite.md)
- [Vitest guide](../../documentation/build-tools/vitest.md)
