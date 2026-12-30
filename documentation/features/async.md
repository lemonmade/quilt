# Asynchronous code

Fetch and cache data with `AsyncAction` and `useAsync()`, and load JavaScript only when you need it with async modules and components that work with server rendering.

Most web applications rely heavily on asynchronous code. The most common example is data fetching: almost every application needs to load the data it renders, and that data is rarely available synchronously. Quilt provides utilities for fetching data asynchronously, giving you deep visibility into the state of your requests, and letting you cache and refresh data as needed.

Quilt also provides utilities for loading the minimal amount of JavaScript in a performance-sensitive way. They build on powerful JavaScript primitives, like [the dynamic `import()` expression](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) and [`<link rel="modulepreload">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel/modulepreload), while giving you fine-grained control over what JavaScript is loaded.

All of the APIs in this guide are available from `@quilted/quilt/async`, which re-exports [`@quilted/async`](/packages/async) and [`@quilted/preact-async`](/packages/preact-async).

## Data fetching

On the web, we commonly use the [`fetch()` API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) to load data from a server, and to perform mutations on that data in response to user actions. `fetch()` is a simple and easy-to-use API, but when building UIs, we often need additional features it doesn’t provide:

- We usually want to synchronously access the data we’ve fetched in the past, without issuing another request.
- We sometimes have multiple parts of the UI that need the same data, and we want to avoid fetching it multiple times.
- We need to manage state for details about the network request, like the loading state, errors, and the data itself.
- We sometimes need to incorporate data other than what we fetch from the server, like local data from various browser APIs.

Quilt offers a wrapper around `fetch()`, or any other asynchronous JavaScript function, that gives you access to these additional features: the `AsyncAction` class.

```ts
import {AsyncAction} from '@quilted/quilt/async';

const fetchUser = new AsyncAction(async (id: string) => {
  const response = await fetch(`/users/${id}`);
  const user = await response.json();
  return user;
});

const user = await fetchUser.run('123');
```

In the example above, we wrap our data fetching function in an `AsyncAction`, and call `run()` to execute it. This example is no better than calling the function directly, though. The real power comes from the additional properties `AsyncAction` exposes.

For example, `value` gives you the last resolved value of the function, and `error` gives you the error from the last call, if it was rejected. `status` is `'pending'` until the first call finishes, and then `'resolved'` or `'rejected'`.

```ts
import {AsyncAction} from '@quilted/quilt/async';

const fetchUser = new AsyncAction(async (id: string) => {
  /* see above */
});

await fetchUser.run('123');

// somewhere else in your code...

switch (fetchUser.status) {
  case 'resolved':
    console.log('Action previously resolved with value:', fetchUser.value);
    break;
  case 'rejected':
    console.log('Last call rejected with error:', fetchUser.error);
    break;
  default:
    console.log('Has not resolved or rejected yet');
}
```

You can call an `AsyncAction`’s `run()` method as many times as you like. If you want details about individual calls, `AsyncAction` also has properties for the currently-running call (`running`), the last finished call (`finished`), and the most recent successful call (`resolved`):

```ts
import {AsyncAction} from '@quilted/quilt/async';

const fetchUser = new AsyncAction(async (id: string) => {
  /* see above */
});

await fetchUser.run('123');
const promise = fetchUser.run('456');

console.log(fetchUser.finished?.status); // 'resolved'
console.log(fetchUser.finished?.value); // user for ID '123'
console.log(fetchUser.finished?.input); // '123'

console.log(fetchUser.running?.status); // 'pending'
console.log(fetchUser.running?.input); // '456'
```

By default, `value` keeps returning the last resolved value while a new call is running, or after a later call fails. Pass `staleWhileRevalidate: false` or `staleIfError: false` as the second argument to the `AsyncAction` constructor to change this behavior.

`run()` skips calling the function again if the input hasn’t changed since the last successful call, and returns the previous promise instead. Pass `{force: true}` to run it anyway, or call `rerun()` to run it again with the last input.

Only one call to each `AsyncAction` can be running at a time. When you start a new call, the earlier pending call is aborted, and it won’t become the `finished` call even if it completes. You can handle this cancellation in your function using the `signal` option, an [`AbortSignal`](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) that `AsyncAction` passes in automatically:

```ts
import {AsyncAction} from '@quilted/quilt/async';

const fetchUser = new AsyncAction(async (id: string, {signal}) => {
  // Pass `signal` through to `fetch()`, so we cancel the request
  // if this call is aborted.
  const response = await fetch(`/users/${id}`, {signal});
  const user = await response.json();
  return user;
});
```

You can also cancel an in-flight call yourself, either by passing a `signal` to `run()`, or by calling the `abort()` method on the running call:

```ts
import {AsyncAction} from '@quilted/quilt/async';

const fetchUser = new AsyncAction(async (id: string) => {
  /* see above */
});

// Aborting the running call directly
fetchUser.run('123');
fetchUser.running?.abort();

// Or, passing a signal in
const controller = new AbortController();
fetchUser.run('456', {signal: controller.signal});
controller.abort();
```

The `signal` option is joined by a `yield()` function, which you can call to publish intermediate values before your function finishes. Each call updates the action’s `value`:

```ts
import {AsyncAction} from '@quilted/quilt/async';

const search = new AsyncAction(async (query: string, {yield: publish}) => {
  publish(await searchLocalCache(query));
  return await searchServer(query);
});
```

### Data fetching in Preact

All of `AsyncAction`’s properties are backed by [signals](../integrations/preact-signals.md). That means any Preact component that reads them automatically re-renders when the state of the action changes:

```tsx
import {useMemo, useEffect} from 'preact/hooks';
import {AsyncAction} from '@quilted/quilt/async';

export function UserDetails() {
  const fetchUser = useMemo(
    () =>
      new AsyncAction(async (id: string) => {
        const response = await fetch(`/users/${id}`);
        const user = await response.json();
        return user;
      }),
    [],
  );

  useEffect(() => {
    fetchUser.run('1');
    return () => fetchUser.running?.abort();
  }, [fetchUser]);

  if (fetchUser.value) {
    return <div>User: {fetchUser.value.name}</div>;
  }

  if (fetchUser.error) {
    return <div>Error: {String(fetchUser.error)}</div>;
  }

  return <div>Loading...</div>;
}
```

This is handy, but you often want to cache asynchronous calls, so that multiple components (or the same component, rendering multiple times) can reuse previous results. Quilt provides an `AsyncActionCache` class for this. Its `create()` method takes a function that creates an `AsyncAction`, and a `key`. It returns the cached action for that key, or creates and caches a new one:

```tsx
import {useMemo, useEffect} from 'preact/hooks';
import {AsyncAction, AsyncActionCache} from '@quilted/quilt/async';

// If you're server rendering, create a new cache for each request instead.
// The next example shows how.
const cache = new AsyncActionCache();

export function UserDetails() {
  const fetchUser = useMemo(
    () =>
      cache.create(
        (cached) =>
          new AsyncAction(
            async (id: string) => {
              const response = await fetch(`/users/${id}`);
              const user = await response.json();
              return user;
            },
            {cached},
          ),
        {key: 'user'},
      ),
    [],
  );

  useEffect(() => {
    fetchUser.run('1');
  }, [fetchUser]);

  // ...render the same way as the previous example
}
```

The `cached` argument contains a previous result for this key, if the cache was created with serialized results (for example, results serialized during server rendering). Passing it to the `AsyncAction` lets the action start out already resolved.

`AsyncActionCache` also has methods to look up and invalidate cached actions: `get(key)` and `has(key)` find an action by key, and `find()`, `filter()`, and `delete()` accept a `key`, a list of `tags`, or a predicate function.

### The `useAsync()` hook

Using an `AsyncAction` directly can feel like a lot of work. You need to grab the cache, create the action, run it at the right times (including when its input changes), and cancel it when the component unmounts. If you want the data to be fetched during server rendering, you also need to suspend while it loads, and send the results from the server to the browser.

The `useAsync()` hook does all of this for you. It takes an async function and some details about how to cache the result, and returns a cached `AsyncAction`. While the action hasn’t finished its first run, the hook suspends, so you can show a loading state with a `Suspense` boundary. The hook caches the action in the `AsyncActionCache` you pass to `QuiltFrameworkContext` with its `async` prop:

```tsx
import {useMemo} from 'preact/hooks';
import {Suspense} from 'preact/compat';
import {useAsync, AsyncActionCache} from '@quilted/quilt/async';
import {QuiltFrameworkContext} from '@quilted/quilt/context';

export function App() {
  // Creates a new cache for each render of the app on the server, and a
  // single cache in the browser.
  const cache = useMemo(() => new AsyncActionCache(), []);

  return (
    <QuiltFrameworkContext async={{cache}}>
      <Suspense fallback="Loading...">
        <UserDetails />
      </Suspense>
    </QuiltFrameworkContext>
  );
}

function UserDetails() {
  const fetchUser = useAsync(
    async (id: string) => {
      const response = await fetch(`https://example.com/users/${id}`);
      const user = await response.json();
      return user;
    },
    {
      key: 'user',
      input: '1',
    },
  );

  // We don't need to run the action ourselves, the hook does that. Because
  // the hook suspends until there is a result, we also don't need to handle
  // the initial pending state.

  if (fetchUser.value) {
    return <div>User: {fetchUser.value.name}</div>;
  }

  return <div>Error: {String(fetchUser.error)}</div>;
}
```

During server rendering, `QuiltFrameworkContext` serializes the results in the cache into the HTML document, under the name `quilt:async`. In the browser, it restores them into the cache you pass, so `useAsync()` uses the server’s results on hydration instead of fetching the data again. The app templates from `pnpm create @quilted` set this up for you, with the cache on the app context as `context.asyncCache`.

To turn this off — for example, to serialize the cache yourself with the `useAsyncActionCacheSerialization()` hook — pass `serialize: false` in the `async` prop, or `serialize={false}` to `QuiltFrameworkContext` to turn off all of its serialization:

```tsx
<QuiltFrameworkContext async={{cache, serialize: false}}>
  {/* ... */}
</QuiltFrameworkContext>
```

> [!WARNING]
> On the server, `fetch()` needs a full URL. Build one from the current request, for example with `new URL('/users/1', useBrowserRequest().url)`, using the [`useBrowserRequest()`](./http.md#reading-cookies-and-other-request-headers) hook.

The action re-runs whenever its `input` changes. You can also pass a signal as the `input`, and the action re-runs when the signal’s value changes, without re-rendering the component:

```tsx
import {useSignal} from '@quilted/quilt/signals';
import {useAsync} from '@quilted/quilt/async';

function UserDetails() {
  const userID = useSignal('1');

  const fetchUser = useAsync(
    async (id: string) => {
      const response = await fetch(`https://example.com/users/${id}`);
      return response.json();
    },
    {key: 'user', input: userID},
  );

  return (
    <div>
      User: {fetchUser.value?.name}{' '}
      <button onClick={() => (userID.value = String(Number(userID.value) + 1))}>
        Next user
      </button>
      {/* `running` gives you access to each new call */}
      {fetchUser.running ? (
        <div>Fetching user {fetchUser.running.input}</div>
      ) : null}
    </div>
  );
}
```

In addition to the async function, `input`, and `key`, `useAsync()` accepts these options:

- `active`: whether the action should run. If `false`, you are responsible for running the action yourself, with the `run()` method of the returned `AsyncAction`. This can be a boolean, or a signal containing a boolean. Defaults to `true`.
- `suspend`: whether the hook suspends while the first run of the action is in progress. If `false`, the hook doesn’t suspend, and you need to handle the `pending` state yourself. Defaults to `true`.
- `cache`: which cache to use. `true` (the default) uses the cache from `QuiltFrameworkContext`, and throws an error if there isn’t one. Pass an `AsyncActionCache` to use a specific cache, or `false` to skip caching.
- `tags`: an array of strings stored on the cached action. You can search for these tags with the cache’s `find()`, `filter()`, and `delete()` methods.
- `signal`: an `AbortSignal` that cancels the action.

You can also pass an existing `AsyncAction` to `useAsync()` instead of a function. The hook runs and suspends on that action, using the `input`, `active`, `suspend`, and `signal` options.

### Retrying and refreshing data

`useAsyncRetry()` re-runs an action when it fails. It retries up to three times by default, which you can change with the `limit` option:

```tsx
import {useAsync, useAsyncRetry} from '@quilted/quilt/async';

function Data() {
  const fetched = useAsync(fetchData, {key: 'data'});
  useAsyncRetry(fetched, {limit: 5});

  // ...
}
```

`useAsyncCacheControl()` re-runs an action once its result is older than `maxAge`, in milliseconds:

```tsx
import {useAsync, useAsyncCacheControl} from '@quilted/quilt/async';

function Data() {
  const fetched = useAsync(fetchData, {key: 'data'});
  useAsyncCacheControl(fetched, {maxAge: 60_000});

  // ...
}
```

### Mutations

For actions that only run in response to user events, like submitting a form, use `useAsyncMutation()`. It returns an `AsyncAction` that never runs on its own, so you call `run()` yourself:

```tsx
import {useAsyncMutation} from '@quilted/quilt/async';

function NewsletterForm() {
  const subscribe = useAsyncMutation(async (email: string) => {
    const response = await fetch('/api/subscribe', {
      method: 'POST',
      body: JSON.stringify({email}),
    });

    if (!response.ok) throw new Error('Could not subscribe');
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        subscribe.run(String(data.get('email')));
      }}
    >
      <input name="email" type="email" />
      <button disabled={subscribe.isRunning}>Subscribe</button>
      {subscribe.status === 'resolved' && <p>Thanks for subscribing!</p>}
    </form>
  );
}
```

### Loading data for routes

If your data belongs to a page of your app, consider loading it with a [route `load` function](./routing.md#loading-data-for-a-route) instead. Route loaders start as soon as the route matches, in parallel with loading the page’s code, and their results are serialized from the server to the browser for you.

## Asynchronous modules

If you’re using Quilt to write a backend server, a package, or a simple application, you may not need any of the utilities described below. When you have a large chunk of code that you only conditionally need, or can delay loading until later, a standard dynamic `import()` expression may be all you need:

```ts
// We've got some analytics code that can run asynchronously. Unless this is
// part of a web application where the code must be more eagerly loaded, we
// can use a standard dynamic `import()`.
export async function loadAnalyticsLazily() {
  const [analytics1, analytics2] = await Promise.all([
    import('./large-analytics-file-1.ts'),
    import('./large-analytics-file-2.ts'),
  ]);

  await Promise.all([analytics1.track(), analytics2.track()]);
}
```

Quilt’s [Rollup](../build-tools/rollup.md) and [Vite](../build-tools/vite.md) plugins treat dynamic imports as bundle “split points”, so each imported module gets its own file.

Dynamic imports are handy, but in a server-rendered web application, they can be a little dangerous. Code only starts loading after the code that imports it has downloaded and run, which can create expensive network waterfalls. On slow network connections, these waterfalls can severely degrade the user experience.

Quilt provides an extension of the dynamic import to help you split up a web application without these waterfalls: `AsyncModule`.

```ts title="app.ts"
import {AsyncModule} from '@quilted/quilt/async';

const myModule = new AsyncModule(() => import('./my-expensive-module.ts'));
```

```ts title="my-expensive-module.ts"
import expensiveDependency from 'expensive-dependency';

export function getContent() {
  return expensiveDependency.getContent();
}
```

`AsyncModule` wraps a dynamic import, and integrates with Quilt’s [server rendering](./server-rendering.md), so that async modules your app uses are included in the server-rendered HTML, either as script tags or as [`<link rel="modulepreload">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel/modulepreload) tags. The class also caches the loaded module, and gives you [signals](../integrations/preact-signals.md) for inspecting its loading state.

> [!NOTE]
> Quilt’s build tools give each `AsyncModule` and `AsyncComponent` an ID, which the server uses to find the module’s assets. This only works when you import `AsyncModule` or `AsyncComponent` from `@quilted/quilt/async`, `@quilted/async`, or `@quilted/preact-async`, and pass the dynamic `import()` directly to it.

If a module has already been loaded, it’s available on the `module` property. If it hasn’t, call the `load()` method to run the dynamic import:

```ts
import {AsyncModule} from '@quilted/quilt/async';

const myModule = new AsyncModule(() => import('./my-expensive-module.ts'));

// `module` is `undefined` if the module has not loaded yet
const resolvedModule = myModule.module ?? (await myModule.load());
```

The `status` (`'pending'`, `'resolved'`, or `'rejected'`), `isLoading`, and `error` properties describe the module’s loading state.

The `AsyncModule` class can be useful in any JavaScript context, but Quilt offers some extra goodies for using it in a Preact application. The `useAsyncModule()` hook [suspends](https://preactjs.com/guide/v10/switching-to-preact/#suspense) while the module is loading, so you can seamlessly use async modules in your components.

During server rendering, Quilt includes the JavaScript and CSS for modules you pass to `useAsyncModule()` in the HTML response, so the browser starts loading them right away, instead of only when your app discovers it needs them.

```tsx
import {AsyncModule, useAsyncModule} from '@quilted/quilt/async';

const myModule = new AsyncModule(() => import('./my-expensive-module.ts'));

export function App() {
  const {getContent} = useAsyncModule(myModule).module!;
  return <>Content: {getContent()}</>;
}
```

### Deferring asynchronous modules

`useAsyncModule()` also accepts a `defer` option. When set to `true`, the hook does _not_ suspend, and you can use the module’s `load()` method to load it later. The module’s `module`, `status`, and `isLoading` properties are backed by signals, so any component that reads them re-renders when the module’s loading state changes.

```tsx
import {AsyncModule, useAsyncModule} from '@quilted/quilt/async';

const myModule = new AsyncModule(() => import('./my-expensive-module.ts'));

export function App() {
  const {isLoading, status, load} = useAsyncModule(myModule, {defer: true});

  return (
    <>
      <div>Status: {status}</div>
      <button onClick={() => load()} disabled={isLoading}>
        Load module
      </button>
    </>
  );
}
```

If you know you’re likely to need an async module later, use the `useAsyncModulePreload()` hook. During server rendering, it adds `<link>` tags to preload the module’s assets. In the browser, it loads the module in an effect.

```tsx
import {AsyncModule, useAsyncModulePreload} from '@quilted/quilt/async';

export const myModule = new AsyncModule(
  () => import('./my-expensive-module.ts'),
);

export function App() {
  useAsyncModulePreload(myModule);

  return <RestOfApp />;
}
```

## Asynchronous components

You can put any code your bundler can turn into a JavaScript module in an `AsyncModule`: an expensive npm dependency, or analytics code you can safely defer until later.

Another common use of async modules is code that you only need conditionally. Perhaps you have a large feature that not all users of your application have access to, or you are experimenting with multiple variations of a page. In a Preact application, we often represent these conditionally-rendered bits of UI as components:

```tsx
function OrderDetails() {
  const hasReturnsFeature = useFeatureIsEnabled('returns');

  return hasReturnsFeature ? <Returns /> : <>There’s nothing for you to do.</>;
}

function Returns() {
  // ...
}
```

In the example above, the code for the `Returns` component is loaded on the page, even if it’s never used. This might not be a problem when the conditionally-rendered components are small, but as an app grows, many parts often become unnecessary for any given user. You can save a lot of bandwidth and initial execution time by splitting the conditionally-rendered code into a dedicated bundle, and loading it only when needed.

Quilt does this with “asynchronous components”. An asynchronous component is an async module whose default export is a component. You can render it with the `AsyncComponent` component:

```tsx
import {AsyncModule, AsyncComponent} from '@quilted/quilt/async';

const returnsModule = new AsyncModule(() => import('./Returns.tsx'));

function OrderDetails() {
  const hasReturnsFeature = useFeatureIsEnabled('returns');

  return hasReturnsFeature ? (
    <AsyncComponent module={returnsModule} />
  ) : (
    <>There’s nothing for you to do.</>
  );
}
```

```tsx title="Returns.tsx"
export default function Returns() {
  // ...
}
```

When the application is server-rendered, the JavaScript and CSS for the component are included in the initial HTML document. In the browser, the component’s code is fetched when it renders (but if it was server-rendered, its code may have already loaded by then). Either way, users without the returns feature never download its code.

Like `useAsyncModule()`, `AsyncComponent` suspends while the module loads. You can wrap it in a `Suspense` component to show a loading state:

```tsx
import {Suspense} from 'preact/compat';
import {AsyncModule, AsyncComponent} from '@quilted/quilt/async';

const returnsModule = new AsyncModule(() => import('./Returns.tsx'));

function OrderDetails() {
  const hasReturnsFeature = useFeatureIsEnabled('returns');

  return hasReturnsFeature ? (
    <Suspense fallback={<LoadingUI />}>
      <AsyncComponent module={returnsModule} />
    </Suspense>
  ) : (
    <>There’s nothing for you to do.</>
  );
}
```

Using suspense this way has an extra benefit for server-rendered apps: Preact preserves the server-rendered markup while async components load in the browser, so each async component can hydrate independently. This pattern is sometimes called “partial hydration” or “islands of interactivity”, and it can help your app respond to user input sooner.

Because a loading UI is so common, `AsyncComponent` accepts a `renderLoading` prop that renders the `Suspense` boundary for you:

```tsx
<AsyncComponent module={returnsModule} renderLoading={<LoadingUI />} />
```

If your async component has props, pass them with the `props` prop:

```tsx
<AsyncComponent
  module={returnsModule}
  renderLoading={<LoadingUI />}
  props={{returns: data.returns}}
/>
```

Using `AsyncComponent` directly can get a little awkward. The `AsyncComponent.from()` helper creates a component that wraps an async module, which you can use just like the “real” component. It accepts the same options as `AsyncComponent` in its second argument, so you get consistent loading behavior wherever you render it. It also accepts a dynamic import function directly, so you don’t need to create an `AsyncModule` yourself:

```tsx
import {AsyncComponent} from '@quilted/quilt/async';

const Returns = AsyncComponent.from(() => import('./Returns.tsx'), {
  renderLoading: <LoadingUI />,
});

function OrderDetails() {
  const data = useData();
  const hasReturnsFeature = useFeatureIsEnabled('returns');

  return hasReturnsFeature ? (
    <Returns returns={data.returns} />
  ) : (
    <>There’s nothing for you to do.</>
  );
}
```

The component `AsyncComponent.from()` returns also has a `load()` method that loads its code, a `module` property with the underlying `AsyncModule`, and a `Preload` component (see [below](#deferring-asynchronous-components)). The `AsyncComponent.from()` format is preferred, and is used in all the [Quilt app templates](../getting-started.md#app-templates).

### Deferring asynchronous components

Like async modules, async components let you take fine-grained control of when their assets load. One useful trick is to defer loading a component’s JavaScript until higher-priority work has finished. You might do this for a component low on the page, or for a part of the page with infrequently-used functionality.

Two options control this:

- `server`: whether the component is rendered during server rendering. Defaults to `true`. When `false`, the server renders the `renderLoading` content instead, and the component only renders in the browser after hydration.
- `client`: how the component behaves in the browser. `true` (the default) loads its code and renders it right away. `'defer'` keeps the server-rendered content in place, but doesn’t load the component’s JavaScript until you call its `load()` method. `false` never loads or renders the component in the browser.

In the example below, we delay loading the component until the browser is idle:

```tsx
import {useEffect} from 'preact/hooks';
import {AsyncComponent} from '@quilted/quilt/async';

const BelowTheFold = AsyncComponent.from(() => import('./BelowTheFold.tsx'), {
  renderLoading: <LoadingUI />,
  client: 'defer',
});

function App() {
  useEffect(() => {
    window.requestIdleCallback(() => {
      BelowTheFold.load();
    });
  }, []);

  return <BelowTheFold />;
}
```

During server rendering, deferred components are still rendered to HTML, and their CSS is included in the initial HTML, so they look correct right away. Quilt also adds `<link rel="modulepreload">` tags for their JavaScript. Pass `preload: false` to skip the preload tags.

If you want to preload the assets for an async component that hasn’t rendered yet, render its `Preload` component. During server rendering, it adds preload tags for the component’s assets, and in the browser, it loads the component’s code:

```tsx
import {AsyncComponent} from '@quilted/quilt/async';

const DetailPage = AsyncComponent.from(() => import('./Detail.tsx'));

export function ListPage() {
  return (
    <>
      <ul>{/* A list that might later show a `DetailPage`... */}</ul>
      <DetailPage.Preload />
    </>
  );
}
```

### Routing with asynchronous components

Many frameworks, like [Next.js](https://nextjs.org/docs/app/building-your-application/routing) and [Remix](https://remix.run/docs/en/main/discussion/routes), split your app’s bundles by route automatically. Route boundaries are reliable places to split up your application, with each part loaded only as needed. However, Quilt doesn’t use [file-system based routing](./routing.md#components-instead-of-file-based-routing), and automatic route splitting doesn’t help when code on a _single_ route could be split up further.

Instead, you create page-based split points by rendering async components for your routes. This takes a little more work, but gives you more control over when assets load, and lets you split complex pages into smaller, conditionally-loaded features:

```tsx
import {Routes} from '@quilted/quilt/navigation';
import {AsyncComponent} from '@quilted/quilt/async';

const ListPage = AsyncComponent.from(() => import('./List.tsx'));
const DetailPage = AsyncComponent.from(() => import('./Detail.tsx'));

const routes = [
  {
    match: '/',
    async load() {
      await ListPage.load();
    },
    render: <ListPage />,
  },
  {
    match: ':id',
    async load() {
      await DetailPage.load();
    },
    render: (_, {matched}) => <DetailPage id={matched} />,
  },
];

export function App() {
  return <Routes list={routes} />;
}
```

Calling the component’s `load()` from the route’s `load` function starts loading the page’s code as soon as the route matches, in parallel with any data the route needs. See [route-based preloading](./routing.md#route-based-preloading).
