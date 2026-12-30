# `@quilted/preact-workers`

Create web workers from Preact apps with a single function call, and call their functions like async methods, keeping heavy work off the main thread.

## Installation

```bash
# npm
npm install @quilted/preact-workers --save
# pnpm
pnpm add @quilted/preact-workers
# yarn
yarn add @quilted/preact-workers
```

Most apps use this package through `@quilted/quilt/threads`, which re-exports everything here along with [`@quilted/threads`](../threads) and [`@quilted/events`](../events). This package re-exports the APIs of [`@quilted/workers`](../workers) (`createWorker()`, `createThreadWorker()`, `ThreadWebWorker`, `retain()` and `release()`) and adds a Preact hook.

## Usage

### Creating a worker

Write the worker as a normal module, and expose functions with `ThreadWebWorker.self.export()`:

```ts title="worker.ts"
import {ThreadWebWorker} from '@quilted/preact-workers';

const api = {
  async search(query: string, documents: string[]) {
    return documents.filter((doc) => doc.includes(query));
  },
};

export type SearchWorkerAPI = typeof api;

ThreadWebWorker.self.export(api);
```

On the main thread, call `createWorker()` with a function that dynamically imports the worker module. Quilt’s build tools find this call and build the module as its own worker script. The result is a `Worker` subclass:

```ts
import {createWorker, ThreadWebWorker} from '@quilted/preact-workers';

const SearchWorker = createWorker(() => import('./worker.ts'));

const worker = new SearchWorker();
const {search} = ThreadWebWorker.import<SearchWorkerAPI>(worker);

const results = await search('qu', ['Preact', 'Quilt']);
```

Quilt only recognizes the call when `createWorker` is imported by name from `@quilted/quilt/threads`, `@quilted/workers` or `@quilted/preact-workers`, and the function contains exactly one `import()` of a static string.

`createThreadWorker()` works the same way, but its instances create the thread for you, with `thread` and `imports` properties.

### Using a worker from a component

`useThreadWorker()` creates an instance of a `createThreadWorker()` class for the component’s lifetime, terminates it on unmount, and returns its thread:

```tsx
import {createThreadWorker, useThreadWorker} from '@quilted/preact-workers';

const SearchWorker = createThreadWorker(() => import('./worker.ts'));

export function Search() {
  const thread = useThreadWorker(SearchWorker);
  const {search} = thread.imports;

  async function handleInput(event: Event) {
    const query = (event.currentTarget as HTMLInputElement).value;
    console.log(await search(query, ['Preact', 'Quilt']));
  }

  return <input type="search" onInput={handleInput} />;
}
```

`thread.imports` is typed from the worker module’s exports, so `search` above is fully typed with no cast. The hook’s type parameters are `<Target, Self>`: what the worker exports, and what this side exports to it (via `options.exports`). Both are usually inferred from the worker constructor.

Workers only exist in the browser. During server rendering, worker instances have no thread to talk to, and calling their methods throws.

## Learn more

- [Web workers](../../documentation/features/workers.md)
- [Web workers and threads](../../documentation/integrations/threads.md)
