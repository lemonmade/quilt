# `@quilted/workers`

Small helpers for creating web workers from modules in your app, with typed function calls powered by `@quilted/threads`.

## Installation

```bash
# npm
npm install @quilted/workers --save
# pnpm
pnpm add @quilted/workers
# yarn
yarn add @quilted/workers
```

In a Quilt app, import from `@quilted/quilt/threads` instead. It re-exports this package through `@quilted/preact-workers`, along with [`@quilted/threads`](../threads/README.md) and a `useThreadWorker()` hook.

## Usage

### `createWorker()`

`createWorker()` takes a function that dynamically imports a module, and returns a `Worker` subclass that runs that module. Quilt’s Vite and Rollup plugins find this call and compile the imported module into its own worker script, so you need to use Quilt’s build tools for it to work:

```ts
import {createWorker} from '@quilted/workers';

const SearchWorker = createWorker(() => import('./search-worker.ts'));

const worker = new SearchWorker();
worker.postMessage({query: 'shoes'});
```

The build tools only recognize `createWorker` (and `createThreadWorker`) when imported by name, called with a function containing a single `import()` of a static string. Instances are real `Worker`s, with a few additions:

- `url`: the `URL` the worker script was loaded from.
- `signal`: an `AbortSignal` that aborts when you call `terminate()`.
- `[Symbol.dispose]()`: terminates the worker, so it works with `using` declarations.

On the server, `createWorker()` is safe to call at the top level of a module, but the worker can’t be started there.

### Calling functions in a worker

To call functions in the worker as if they were local async functions, pair `createWorker()` with [`ThreadWebWorker`](../threads/README.md), which this package re-exports from `@quilted/threads`. In the worker, expose functions with `ThreadWebWorker.self.export()`:

```ts
// search-worker.ts
import {ThreadWebWorker} from '@quilted/workers';

ThreadWebWorker.self.export({
  async search(query: string) {
    return [`Results for ${query}`];
  },
});
```

```ts
// app.ts
import {createWorker, ThreadWebWorker} from '@quilted/workers';

const SearchWorker = createWorker(() => import('./search-worker.ts'));

const worker = new SearchWorker();
const {search} = ThreadWebWorker.import<{
  search(query: string): Promise<string[]>;
}>(worker);

const results = await search('shoes');
```

`createThreadWorker()` is a shorthand that does this wrapping for you: its instances have a `thread` and an `imports` object for calling the worker’s functions, and its constructor accepts `ThreadWebWorker` options like `exports`. When Quilt builds a `createThreadWorker()` worker, it exposes the worker module’s exports automatically.

This package also re-exports `retain()` and `release()` from `@quilted/threads`.

## Learn more

- [Web workers](../../documentation/features/workers.md)
- [Threads](../../documentation/integrations/threads.md)
