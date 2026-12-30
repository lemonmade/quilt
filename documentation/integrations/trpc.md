# tRPC

Add a type-safe [tRPC](https://trpc.io) API to a Quilt app, with queries that run during server rendering and hydrate in the browser without refetching.

tRPC lets you define backend procedures in TypeScript and call them from your components with fully inferred input and output types, with no schema files or code generation. In a Quilt app you get three pieces:

- A tRPC **router**, served from your app's [Hono](./hono.md) server.
- tRPC's React Query bindings, connected to Quilt's server rendering through [`@quilted/react-query`](./tanstack-query.md).
- **`@quilted/trpc`**, which lets server rendering call your router directly instead of making HTTP requests to itself.

> [!TIP]
> Starting a new project? Run `pnpm create @quilted app --template trpc` to get everything in this guide already set up.

## Install

```bash
pnpm add --save-dev @trpc/server @trpc/client @trpc/react-query @tanstack/react-query @quilted/react-query @quilted/trpc zod
```

`zod` is optional. It's only used here to validate procedure inputs. `@trpc/react-query` and `@tanstack/react-query` are React libraries, so your app needs Quilt's React-to-Preact aliasing. The app templates set it up for you, and [Using React libraries](./react-libraries.md) explains how it works.

## 1. Define a router

```ts title="trpc.ts"
import {z} from 'zod';
import {initTRPC} from '@trpc/server';

const t = initTRPC.create();

export const appRouter = t.router({
  message: t.procedure.input(z.string()).query(({input}) => `Hello ${input}!`),
});

// Export only the *type* to client code. Components never import the router itself.
export type AppRouter = typeof appRouter;
```

## 2. Serve the router from your app server

Add a route to `server.tsx` that hands requests to tRPC's fetch adapter. Register it **before** the catch-all route that renders your app:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {fetchRequestHandler} from '@trpc/server/adapters/fetch';

import {appRouter} from './trpc.ts';

const app = new Hono();

app.all('/api/*', (c) =>
  fetchRequestHandler({
    endpoint: '/api',
    req: c.req.raw,
    router: appRouter,
    createContext: () => ({}),
  }),
);

// ...the `app.get('*')` route that renders your app (see below)

export default app;
```

## 3. Create the tRPC React bindings

```ts title="context/trpc.ts"
import {createTRPCReact, type CreateTRPCReact} from '@trpc/react-query';

import type {AppRouter} from '../trpc.ts';

export const trpc: CreateTRPCReact<AppRouter, {}> =
  createTRPCReact<AppRouter>();
```

## 4. Create clients per environment

The tRPC template keeps app-wide objects on an app context with one implementation for the browser and one for the server. The browser talks to `/api` over HTTP. The server uses `createDirectClient()` from `@quilted/trpc/server`, which calls your router's procedures in-process:

```ts title="context/browser.ts"
import {httpBatchLink} from '@trpc/client';
import {QueryClient} from '@tanstack/react-query';
import {Navigation} from '@quilted/quilt/navigation';
import {Localization} from '@quilted/quilt/localize';

import {trpc} from './trpc.ts';
import type {AppContext} from './types.ts';

export class BrowserAppContext implements AppContext {
  readonly navigation: Navigation;
  readonly localization: Localization;
  readonly trpc: AppContext['trpc'];
  readonly queryClient: QueryClient;

  constructor() {
    this.navigation = new Navigation();
    this.localization = new Localization(navigator.language);
    this.queryClient = new QueryClient();
    this.trpc = trpc.createClient({
      links: [httpBatchLink({url: new URL('/api', window.location.href).href})],
    });
  }
}
```

```ts title="context/server.ts"
import {QueryClient} from '@tanstack/react-query';
import {createDirectClient} from '@quilted/trpc/server';
import {Navigation} from '@quilted/quilt/navigation';
import {Localization, parseAcceptLanguageHeader} from '@quilted/quilt/localize';

import {appRouter} from '../trpc.ts';
import type {AppContext} from './types.ts';

export class ServerAppContext implements AppContext {
  readonly navigation: Navigation;
  readonly localization: Localization;
  readonly trpc: AppContext['trpc'];
  readonly queryClient: QueryClient;

  constructor(request: Request) {
    this.navigation = new Navigation(request.url);
    this.localization = new Localization(
      parseAcceptLanguageHeader(request.headers.get('Accept-Language') ?? '') ??
        'en',
    );
    // Calls procedures in-process instead of over HTTP.
    this.trpc = createDirectClient(appRouter);
    // A fresh QueryClient per request, so users never share cached data.
    this.queryClient = new QueryClient();
  }
}
```

```ts title="context/types.ts"
import type {TRPCClient} from '@trpc/client';
import type {QueryClient} from '@tanstack/react-query';
import type {Navigation} from '@quilted/quilt/navigation';
import type {Localization} from '@quilted/quilt/localize';

import type {AppRouter} from '../trpc.ts';

export interface AppContext {
  readonly navigation: Navigation;
  readonly localization: Localization;
  readonly trpc: TRPCClient<AppRouter>;
  readonly queryClient: QueryClient;
}
```

Your `browser.tsx` creates a `BrowserAppContext` and hydrates `<App context={context} />`. Your server's catch-all route creates a `ServerAppContext` from the incoming request and renders the same `App`:

```tsx title="server.tsx"
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

const assets = new BrowserAssets();

app.get('*', async (c) => {
  const request = c.req.raw;

  const [{App}, {ServerAppContext}] = await Promise.all([
    import('./App.tsx'),
    import('./context/server.ts'),
  ]);

  return renderAppToHTMLResponse(
    <App context={new ServerAppContext(request)} />,
    {request, assets},
  );
});
```

## 5. Render the providers

Wrap your app in tRPC's provider and `ReactQueryContext` from `@quilted/react-query`. The provider is what makes tRPC queries run during server rendering and serializes their results into the HTML:

```tsx title="App.tsx"
import {QuiltFrameworkContext} from '@quilted/quilt/context';
import {ReactQueryContext} from '@quilted/react-query';

import {trpc} from './context/trpc.ts';
import type {AppContext} from './context/types.ts';

export function App({context}: {context: AppContext}) {
  return (
    <QuiltFrameworkContext
      navigation={context.navigation}
      localization={context.localization}
    >
      <trpc.Provider client={context.trpc} queryClient={context.queryClient}>
        <ReactQueryContext client={context.queryClient}>
          {/* Your routes */}
        </ReactQueryContext>
      </trpc.Provider>
    </QuiltFrameworkContext>
  );
}
```

## 6. Query from components

Use the **suspense** variants of tRPC's hooks for data that should be server-rendered:

```tsx title="features/home/Home.tsx"
import {trpc} from '~/context/trpc.ts';

export default function Home() {
  const [message] = trpc.message.useSuspenseQuery('world');

  return <p>{message}</p>;
}
```

On the server, the component suspends until `createDirectClient()` resolves the query. Quilt waits for it, renders the result, and serializes the query cache into the page. In the browser, the cache is hydrated before your components render, so the query doesn't run again.

Mutations work exactly as in any tRPC app: `trpc.someMutation.useMutation()`, sent over HTTP through `httpBatchLink`.

## Gotchas

- **Use `useSuspenseQuery` for server-rendered data.** Non-suspense `useQuery` doesn't fetch during server rendering, so it renders its loading state and fetches only after hydration. Make sure a `<Suspense>` boundary sits above suspending components. The template's `Frame` component renders one around every route.
- **Direct calls skip `createContext`.** `createDirectClient()` calls procedures with an empty context object (`{}`). If your procedures depend on context (such as the current user or a database handle), make them handle that case during server rendering, or build the needed values into your router.
- **Use an absolute URL for `httpBatchLink`.** The browser context resolves `/api` against `window.location.href`. If you ever create an HTTP client on the server, it needs an absolute URL too.
- **One `QueryClient` per request.** Never create the server's `QueryClient` at module scope, or cached data will leak between users.

## Next steps

- Read the [TanStack Query guide](./tanstack-query.md) for cache configuration and other ways to fetch data with it.
- Learn about [tRPC procedures](https://trpc.io/docs/server/procedures) and [input validation](https://trpc.io/docs/server/validators).
- Deploy your app to [Node.js](../deploy/node.md) or [Cloudflare](../deploy/cloudflare.md).
