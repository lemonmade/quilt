# TanStack Query

Use [TanStack Query](https://tanstack.com/query/latest) (React Query) in a Quilt app, with queries that run during server rendering and are serialized into the page, so the browser starts with data instead of a loading spinner.

TanStack Query handles caching, deduplication, background refetching, and mutations for any async data source. The `@quilted/react-query` package connects it to Quilt. It runs your queries during [server rendering](../features/server-rendering.md), writes the resulting cache into the HTML, and hydrates that cache in the browser before your components render.

## Install

```bash
pnpm add @tanstack/react-query @quilted/react-query
```

`@tanstack/react-query` imports `react`, so your app needs Quilt's React-to-Preact aliasing. Apps created with `pnpm create @quilted app` already have it. If yours doesn't, see [Using React libraries](./react-libraries.md).

## Set up `ReactQueryContext`

TanStack's docs tell you to render a `QueryClientProvider`. In Quilt, render `ReactQueryContext` instead. It renders the provider for you, and also handles serialization and hydration:

```tsx title="App.tsx"
import {useMemo} from 'preact/hooks';
import {Suspense} from 'preact/compat';
import {QueryClient} from '@tanstack/react-query';
import {ReactQueryContext} from '@quilted/react-query';

export function App() {
  // Created once per render of the app: once per request on the server,
  // and once when the app starts in the browser.
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          // Treat server-rendered data as fresh for a bit, so the browser
          // doesn't refetch it immediately after hydration.
          queries: {staleTime: 60 * 1000},
        },
      }),
    [],
  );

  return (
    <ReactQueryContext client={queryClient}>
      <Suspense fallback={null}>
        <Weather />
      </Suspense>
    </ReactQueryContext>
  );
}

export default App;
```

Here's what `ReactQueryContext` does:

- **On the server**, it registers a serialization that calls TanStack's `dehydrate()` on your client once rendering finishes. Every query in the cache ends up in a `<script type="quilt/serialization">` tag in the page.
- **In the browser**, it reads that serialization and passes it to TanStack's `HydrationBoundary`, so the cache already holds your server's data on the first render.

## Fetch data with suspense

Use `useSuspenseQuery()` for data you want in the server-rendered HTML:

```tsx title="Weather.tsx"
import {useSuspenseQuery} from '@tanstack/react-query';
import {useBrowserRequest} from '@quilted/quilt/browser';

export function Weather() {
  const {url} = useBrowserRequest();

  const {data} = useSuspenseQuery({
    queryKey: ['weather', 'ottawa'],
    queryFn: async () => {
      // Server rendering has no "current page" to resolve relative URLs
      // against, so build an absolute URL from the request.
      const response = await fetch(new URL('/api/weather?city=ottawa', url));
      return (await response.json()) as {temperature: number};
    },
  });

  return <p>It’s {data.temperature}° outside.</p>;
}
```

During server rendering, Quilt renders with Preact's async renderer, which waits for suspended components. The component suspends, the query resolves, and the HTML includes the temperature. The browser then hydrates with the same data and makes no request.

The API route can live in the same app's [Hono server](./hono.md):

```tsx title="server.tsx"
app.get('/api/weather', (c) => c.json({temperature: 21}));
```

## Mutations

Mutations only run in the browser, so they need nothing special. Use `useMutation()` and invalidate queries as usual:

```tsx
import {useMutation, useQueryClient} from '@tanstack/react-query';

export function RefreshButton() {
  const queryClient = useQueryClient();

  const refresh = useMutation({
    mutationFn: () => fetch('/api/weather/refresh', {method: 'POST'}),
    onSuccess: () => queryClient.invalidateQueries({queryKey: ['weather']}),
  });

  return (
    <button onClick={() => refresh.mutate()} disabled={refresh.isPending}>
      Refresh
    </button>
  );
}
```

## GraphQL with TanStack Query

`@quilted/react-query` also includes hooks for running Quilt's typed GraphQL operations through TanStack Query:

| Hook                                      | Wraps                | Notes                                                                           |
| ----------------------------------------- | -------------------- | ------------------------------------------------------------------------------- |
| `useGraphQLQuery(query, options?)`        | `useSuspenseQuery()` | Suspends, so it runs during server rendering.                                   |
| `useLazyGraphQLQuery(query, options?)`    | `useQuery()`         | Doesn't suspend. Fetches in the browser.                                        |
| `useGraphQLMutation(mutation, options?)`  | `useMutation()`      | `mutate()` takes the operation's variables.                                     |
| `useGraphQLQueryOptions(query, options?)` | N/A                  | Returns a query options object (`queryKey`, `queryFn`) for other TanStack APIs. |

Each hook needs a GraphQL fetch function. Pass one as the `fetch` option, or provide one app-wide through the `graphql` prop of `QuiltFrameworkContext`. Query keys are built from the operation's ID and its variables, so you don't have to write them yourself. GraphQL errors are thrown, which triggers TanStack's error handling.

```tsx
import {useGraphQLQuery} from '@quilted/react-query';

import productQuery from './ProductQuery.graphql';

export function Product({id}: {id: string}) {
  const {data} = useGraphQLQuery(productQuery, {variables: {id}});
  return <h1>{data.product.title}</h1>;
}
```

> [!NOTE] > `@quilted/quilt/graphql` also exports a `useGraphQLQuery()` hook, which is Quilt's built-in GraphQL client and doesn't use TanStack Query. Pick one data layer per app, and watch which package you import from. The [GraphQL guide](./graphql.md) covers the built-in client.

## Gotchas

- **One `QueryClient` per request on the server.** Create it inside a component (as above) or in a per-request context object. Never create it at module scope in server code, or one user's cached data could appear in another user's page.
- **Non-suspense queries don't server-render.** `useQuery()` fetches in an effect, and effects don't run on the server. Use `useSuspenseQuery()` (or `useGraphQLQuery()`) for content that should appear in the initial HTML, with a `<Suspense>` boundary above it.
- **Set a `staleTime`.** With TanStack's default `staleTime` of `0`, hydrated data counts as stale right away, and queries refetch in the background as soon as they mount in the browser.
- **Only serializable data survives.** The dehydrated cache passes through Quilt's serializer, which handles JSON values plus `Date`, `Map`, `Set`, `URL`, `RegExp`, and typed arrays. Class instances become plain objects.

## Next steps

- [tRPC](./trpc.md) builds on this setup to add a type-safe API layer.
- Read the TanStack docs on [query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) and [SSR](https://tanstack.com/query/latest/docs/framework/react/guides/ssr).
- Compare with Quilt's built-in [async data fetching](../features/async.md) utilities.
