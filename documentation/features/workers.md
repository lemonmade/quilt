# Web workers

Quilt can bundle any module in your app as a [web worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API), and lets you call functions in that worker as if they were normal async functions.

Web workers run JavaScript off the main thread, which keeps your UI responsive during expensive work like parsing large files, crunching data, or running a search index. They can be awkward to set up, though: you need a separate bundle for the worker, a URL to load it from, and a `postMessage()` protocol to talk to it. Quilt handles all three.

## Creating a worker

Write the code that should run in the worker as a normal module. Use `ThreadWebWorker.self.export()` to expose functions to the page that creates the worker:

```ts title="worker.ts"
import {ThreadWebWorker} from '@quilted/quilt/threads';

ThreadWebWorker.self.export({
  async sayHello(name: string) {
    return `Hello ${name}`;
  },
});
```

In your app, call `createWorker()` with a function that dynamically imports the worker module. Quilt's build tools spot this call and compile the imported module into its own worker script. `createWorker()` returns a `Worker` subclass that loads that script:

```ts title="browser.ts"
import {createWorker, ThreadWebWorker} from '@quilted/quilt/threads';

const GreeterWorker = createWorker(() => import('./worker.ts'));

const worker = new GreeterWorker();
const {sayHello} = ThreadWebWorker.import<{
  sayHello(name: string): Promise<string>;
}>(worker);

const greeting = await sayHello('world'); // 'Hello world'
```

`ThreadWebWorker.import()` returns a proxy object. Each method call is sent to the worker as a message, and the result comes back as a promise.

Because the worker is a real `Worker`, you can still use `postMessage()`, `addEventListener('message')`, and the rest of the standard API. The instances `createWorker()` creates also have:

- `url`: the `URL` the worker script was loaded from.
- `signal`: an `AbortSignal` that aborts when you call `terminate()`.
- `[Symbol.dispose]()`: terminates the worker, so you can use it with `using` declarations.

> [!NOTE]
> Quilt needs to find the `createWorker()` call when it builds your code, so a few rules apply:
>
> - Import `createWorker` by name from `@quilted/quilt/threads`, `@quilted/workers`, or `@quilted/preact-workers`.
> - Pass a function that contains exactly one `import()` of a static string, like `() => import('./worker.ts')`.

## How workers are built

Workers work the same way in development and production:

- In development, Quilt's Vite plugin serves the worker module as an ES module worker.
- In production, Quilt's Rollup plugin bundles the worker separately and writes it to `build/assets` with your other browser assets, using the same base URL. If every browser in a build's targets supports module workers, the worker is built as an ES module. If not, it's built as a single classic script.

If your page and assets are on different origins (for example, assets on a CDN), `createWorker()` loads the script through a small same-origin [blob URL](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static) that calls `importScripts()`, since browsers only allow same-origin worker scripts.

### Workers and server rendering

Workers only exist in the browser. When Quilt builds your server, it replaces the `createWorker()` argument with a placeholder, so the worker code isn't bundled into your server. Calling `createWorker()` at the top level of a module is safe on the server, but you can't start a worker there. Create and use workers in effects or event handlers, which only run in the browser:

```tsx title="features/search/Search.tsx"
import {useEffect, useState} from 'preact/hooks';
import {createWorker, ThreadWebWorker} from '@quilted/quilt/threads';

const SearchWorker = createWorker(() => import('./worker.ts'));

export function Search({query}: {query: string}) {
  const [results, setResults] = useState<string[]>([]);

  useEffect(() => {
    const worker = new SearchWorker();
    const {search} = ThreadWebWorker.import<{
      search(query: string): Promise<string[]>;
    }>(worker);

    search(query).then(setResults);

    return () => worker.terminate();
  }, [query]);

  return (
    <ul>
      {results.map((result) => (
        <li>{result}</li>
      ))}
    </ul>
  );
}
```

## Passing functions and other values

Workers communicate through [`@quilted/threads`](/packages/threads), which `@quilted/quilt/threads` re-exports. Threads can pass more than plain data. Arguments and return values can include functions (called back across the thread boundary), and you can share `AbortSignal`s and [Preact signals](https://github.com/preactjs/signals) with the `ThreadAbortSignal` and `ThreadSignal` helpers. See the [`@quilted/threads` documentation](/packages/threads) for how serialization and memory management work.

## Talking to other JavaScript environments

The same thread API works for more than web workers. `@quilted/quilt/threads` also exports:

- `ThreadMessagePort`, for `MessagePort`s from a `MessageChannel`.
- `ThreadWindow`, for iframes, popups, and their parent or opener windows.
- `ThreadBroadcastChannel`, for `BroadcastChannel`s shared between tabs.
- `ThreadServiceWorker` and `ThreadServiceWorkerClients`, for service workers.
- `ThreadBrowserWebSocket`, for WebSocket connections.

For example, a page can talk to an iframe it embeds:

```ts title="browser.ts"
import {ThreadWindow} from '@quilted/quilt/threads';

if (window.parent !== window) {
  // Inside the iframe: call a function the parent exported.
  const {connect} = ThreadWindow.parent.import();

  await connect({
    async sayHello(name: string) {
      return `Hello ${name}`;
    },
  });
} else {
  // In the parent page: create the iframe and export functions to it.
  const iframe = document.createElement('iframe');
  iframe.src = '/iframe';
  document.body.append(iframe);

  ThreadWindow.iframe.export(iframe, {
    async connect({sayHello}) {
      console.log(await sayHello('world'));
    },
  });
}
```
