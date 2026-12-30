# Web workers and threads

Move expensive work off the main thread with web workers that Quilt bundles for you, and call into them, or into iframes, popups, and other windows, as if they were ordinary async functions with `@quilted/threads`.

Two pieces work together here:

- **`createWorker()`** tells Quilt's build to compile a module as a separate web worker bundle, and gives you a `Worker` class that loads it.
- **`@quilted/threads`** wraps anything that speaks `postMessage()` (workers, windows, message ports, broadcast channels, WebSockets) in a "thread". A thread lets you call the other side's functions and await their results, and it can pass functions, `AbortSignal`s, and Preact signals across the boundary.

Everything is available from `@quilted/quilt/threads`.

## Install

Nothing to install for apps that use `@quilted/quilt`. Outside of Quilt apps, the standalone packages are `@quilted/threads` and `@quilted/workers`.

## Create a worker

Write the worker as a regular module. Inside it, use `ThreadWebWorker.self.export()` to expose functions to the page:

```ts title="features/search/worker.ts"
import {ThreadWebWorker} from '@quilted/quilt/threads';

const api = {
  async search(query: string, documents: string[]) {
    // Imagine something CPU-heavy here, like fuzzy matching or parsing.
    const normalized = query.toLowerCase();
    return documents.filter((doc) => doc.toLowerCase().includes(normalized));
  },
};

export type SearchWorkerAPI = typeof api;

ThreadWebWorker.self.export(api);
```

On the main thread, create a worker class with `createWorker()`, passing a function that dynamically imports the worker module:

```ts title="features/search/search-worker.ts"
import {createWorker} from '@quilted/quilt/threads';

export const SearchWorker = createWorker(() => import('./worker.ts'));
```

Quilt rewrites this call at build time. A Babel plugin finds `createWorker()` calls, and the Vite and Rollup plugins build the imported module (and its dependencies) as its own worker bundle. The resulting class creates a real `Worker` pointing at that bundle, and works in both development and production.

> [!NOTE]
> Quilt only recognizes `createWorker()` when it's imported from `@quilted/quilt/threads`, `@quilted/workers`, or `@quilted/preact-workers`. Pass it a function containing exactly one `import()`.

## Call the worker from a component

Connect to the worker with `ThreadWebWorker.import()`, which returns an object whose methods send messages to the worker and resolve with its results:

```tsx title="features/search/Search.tsx"
import {useEffect, useRef} from 'preact/hooks';
import {useSignal} from '@quilted/quilt/signals';
import {ThreadWebWorker, type ThreadImports} from '@quilted/quilt/threads';

import {SearchWorker} from './search-worker.ts';
import type {SearchWorkerAPI} from './worker.ts';

const DOCUMENTS = ['Preact', 'Quilt', 'Hono', 'Rollup', 'Vite'];

export function Search() {
  const worker = useRef<ThreadImports<SearchWorkerAPI>>();
  const results = useSignal<string[]>([]);

  // Workers only exist in the browser, so create them in an effect.
  useEffect(() => {
    const instance = new SearchWorker();
    worker.current = ThreadWebWorker.import<SearchWorkerAPI>(instance);
    return () => instance.terminate();
  }, []);

  async function handleInput(event: Event) {
    const query = (event.currentTarget as HTMLInputElement).value;
    results.value = (await worker.current?.search(query, DOCUMENTS)) ?? [];
  }

  return (
    <>
      <input type="search" onInput={handleInput} placeholder="Search…" />
      <ul>
        {results.value.map((result) => (
          <li key={result}>{result}</li>
        ))}
      </ul>
    </>
  );
}
```

Every imported method returns a promise, even if the worker's implementation is synchronous. Pass `ThreadWebWorker.import()` a `signal` option to stop the thread when an `AbortSignal` aborts, or call `instance.terminate()` to shut the worker down. The worker class also implements `Symbol.dispose`, so you can declare it with `using`.

## What can cross a thread

Arguments and return values go through the structured clone algorithm, with some additions:

- **Functions.** Pass a callback and the other side gets a proxy it can call. The call is async and runs in the original thread.
- **`URL`s** and **async iterators** work out of the box.
- **`AbortSignal`s**: serialize with `ThreadAbortSignal.serialize(signal)` and revive on the other side with `new ThreadAbortSignal(serialized)`.
- **Preact signals**: see below.

Class instances lose their prototypes, and `WeakMap` and `WeakSet` can't be sent. Proxied functions are released automatically through `FinalizationRegistry` where supported. For manual memory management, use `ThreadFunctionsManualMemoryManagement` together with `retain()` and `release()`.

## Sharing signals between threads

`ThreadSignal`, from `@quilted/quilt/threads` (or `@quilted/threads/signals`), mirrors a [Preact signal](./preact-signals.md) into another thread. Changes propagate automatically:

```ts title="Main thread"
import {signal} from '@quilted/quilt/signals';
import {ThreadSignal} from '@quilted/quilt/threads';

const progress = signal(0);

// `writable: true` lets the worker write back to `progress`.
await worker.process(ThreadSignal.serialize(progress, {writable: true}));
```

```ts title="worker.ts"
import {
  ThreadWebWorker,
  ThreadSignal,
  type ThreadSignalSerialization,
} from '@quilted/quilt/threads';

ThreadWebWorker.self.export({
  async process(serialized: ThreadSignalSerialization<number>) {
    const progress = new ThreadSignal(serialized);

    for (let step = 1; step <= 10; step++) {
      // ...do a chunk of work
      progress.value = step / 10;
    }
  },
});
```

Components on the main thread that read `progress.value` re-render as the worker reports progress.

## Beyond workers

The same thread API works with other message-passing targets:

| Class                    | Connects to                                                            |
| ------------------------ | ---------------------------------------------------------------------- |
| `ThreadWebWorker`        | A `Worker`, or `self` inside one                                       |
| `ThreadWindow`           | An iframe (`ThreadWindow.iframe`), `window.parent`, or `window.opener` |
| `ThreadMessagePort`      | One end of a `MessageChannel`                                          |
| `ThreadBroadcastChannel` | A `BroadcastChannel`                                                   |
| `ThreadBrowserWebSocket` | A browser `WebSocket` (uses JSON serialization)                        |
| `ThreadServiceWorker`    | A service worker                                                       |

When talking to another origin through `ThreadWindow`, always pass a `targetOrigin` (for example, `ThreadWindow.parent({targetOrigin: 'ancestor'})`) so the thread only accepts messages from windows you trust.

## Gotchas

- **Don't create workers during render.** Server rendering has no `Worker` global. On the server, `createWorker()` returns a placeholder class, and connecting a thread to it fails. Create workers in `useEffect()` or in response to user actions.
- **Workers can't touch the DOM.** Keep DOM work on the main thread, and send plain data back and forth.
- **Keep worker modules lean.** Everything a worker imports ends up in its own bundle, separate from your main app bundle. Shared dependencies are downloaded twice.
- **Every call is async.** Even reading a value from another thread needs `await`. Batch work into fewer, larger calls to avoid message overhead.

## Next steps

- Learn more about [workers in Quilt](../features/workers.md).
- Share reactive state across threads with [Preact Signals](./preact-signals.md).
- See MDN's [Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) for what workers can and can't do.
