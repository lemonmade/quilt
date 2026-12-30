# `@quilted/babel`

Small Babel plugins that prepare Quilt’s async modules and web workers for bundling, so each lazy import or worker gets its own output file.

## Installation

Most projects never install this package directly: [`@quilted/vite`](../vite/README.md) and [`@quilted/rollup`](../rollup/README.md) depend on it and run both plugins for you. If you are wiring up your own Babel setup, install it alongside `@babel/core`:

```bash
# npm
npm install @quilted/babel @babel/core --save-dev
# pnpm
pnpm add --save-dev @quilted/babel @babel/core
# yarn
yarn add @quilted/babel @babel/core --dev
```

## Usage

The package has two entry points, each with a default-exported Babel plugin. The root `@quilted/babel` entry exports nothing.

```js
// babel.config.js
export default {
  plugins: ['@quilted/babel/async', '@quilted/babel/workers'],
};
```

These plugins only rewrite imports. A bundler plugin then has to resolve the special module IDs they produce, which is what Quilt’s `asyncModules()` and `workers()` Rollup plugins do (see [`@quilted/rollup`](../rollup/README.md)).

### `@quilted/babel/async`

Finds calls to `AsyncModule` and `AsyncComponent` whose loader contains a single dynamic `import()`, and rewrites that import to a `quilt-async-module:` ID. The bundler uses this to give each async module a stable ID and to preload its assets during server rendering.

```tsx
import {AsyncComponent} from '@quilted/quilt/async';

// The dynamic import here is rewritten by the plugin.
const Settings = AsyncComponent.from(() => import('./Settings.tsx'));
```

By default it processes imports from `@quilted/async`, `@quilted/preact-async`, and `@quilted/quilt/async`. Use the `packages` option to change which packages and import names it looks for:

```js
export default {
  plugins: [
    [
      '@quilted/babel/async',
      {packages: {'my-async-library': ['AsyncModule', 'AsyncComponent']}},
    ],
  ],
};
```

The loader can only contain one dynamic import, and its specifier must be a static string.

### `@quilted/babel/workers`

Finds calls to `createWorker` and `createThreadWorker` whose first argument contains a dynamic `import()`, and replaces it with an import of a generated worker module (`\0quilt-worker:...`). By default it processes `@quilted/workers`, `@quilted/preact-workers`, and `@quilted/quilt/threads`.

```ts
import {createThreadWorker} from '@quilted/quilt/threads';

const SearchWorker = createThreadWorker(() => import('./worker.ts'));
```

It accepts these options:

- `packages`: the packages and import names to process, in the same shape as the async plugin.
- `noop`: replace each worker with a stand-in that throws when you call it. Quilt uses this for server builds, where web workers don’t exist.

## Learn more

- [Asynchronous code](../../documentation/features/async.md)
- [Web workers](../../documentation/features/workers.md)
