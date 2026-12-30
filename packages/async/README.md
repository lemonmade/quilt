# `@quilted/async`

Small, signal-backed primitives for async work: run and cache async actions, lazy-load modules, and carry results from the server to the browser.

## Installation

```bash
# npm
npm install @quilted/async --save
# pnpm
pnpm add @quilted/async
# yarn
yarn add @quilted/async
```

In a Quilt app, import these from `@quilted/quilt/async` instead. It re-exports this package along with the Preact hooks and components from `@quilted/preact-async`.

## Usage

### `AsyncAction`

An `AsyncAction` wraps an async function and tracks its latest result in [signals](https://github.com/preactjs/signals), so reading `value`, `status` or `isRunning` inside a component or `effect()` re-runs it when they change. The function receives the input and an `AbortSignal`:

```ts
import {AsyncAction} from '@quilted/async';

const product = new AsyncAction(async (id: string, {signal}) => {
  const response = await fetch(`/api/products/${id}`, {signal});
  return (await response.json()) as {id: string; title: string};
});

await product.run('123');

product.value; // {id: '123', title: '...'}
product.status; // 'pending' | 'resolved' | 'rejected'
product.isRunning; // false
```

Calling `run()` again with the same input returns the existing result. Starting a new run aborts the one in progress. Use `rerun()` (or `run(input, {force: true})`) to refresh. While a refresh is running, `value` keeps the previous result by default; pass `staleWhileRevalidate: false` or `staleIfError: false` to the constructor to change that.

### `AsyncActionCache`

An `AsyncActionCache` stores actions by key so that many parts of an app can share the same request. It can be serialized on the server and restored in the browser, so data loaded during server rendering doesn’t have to be fetched again:

```ts
import {AsyncActionCache} from '@quilted/async';

const cache = new AsyncActionCache();

async function fetchProduct(id: string) {
  const response = await fetch(`/api/products/${id}`);
  return response.json();
}

await cache.run(fetchProduct, {key: ['product', '123'], input: '123'});

// On the server, after rendering
const serialized = cache.serialize();

// In the browser
const browserCache = new AsyncActionCache(serialized);
```

Use `get()`, `has()`, `find()`, `filter()` and `delete()` to look up or remove entries by `key`, `tags` or `status`.

### `AsyncModule`

An `AsyncModule` lazily loads a module with a dynamic `import()`, exposing the same signal-backed `module`, `status`, `error` and `isLoading` fields:

```ts
import {AsyncModule} from '@quilted/async';

const editor = new AsyncModule(() => import('./Editor.tsx'));

const {Editor} = await editor.load();
```

## Learn more

- [Asynchronous code](../../documentation/features/async.md)
