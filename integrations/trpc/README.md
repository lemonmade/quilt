# `@quilted/trpc`

Call your tRPC router directly during server rendering, so Quilt apps render tRPC queries in-process instead of making HTTP requests to themselves.

## Installation

```bash
# npm
npm install @quilted/trpc @trpc/server @trpc/client --save
# pnpm
pnpm add @quilted/trpc @trpc/server @trpc/client
# yarn
yarn add @quilted/trpc @trpc/server @trpc/client
```

It requires tRPC v11 (`@trpc/server` and `@trpc/client` `^11.0.0`). The tRPC app template (`pnpm create @quilted app --template trpc`) already includes this package and a working setup.

## Usage

The package root exports nothing. Everything lives in `@quilted/trpc/server`, which you should only import from server code.

### `createDirectClient()`

Creates an untyped tRPC client that runs procedures on your router in the same process. Use it on the server, and an HTTP link (like `httpBatchLink()`) in the browser:

```ts
// context/server.ts
import {createDirectClient} from '@quilted/trpc/server';

import {appRouter} from '../trpc.ts';

export class ServerAppContext {
  readonly trpc = createDirectClient(appRouter);
}
```

You can pass additional `links` as the second argument. They run before the direct link, which always comes last:

```ts
import {loggerLink} from '@trpc/client';
import {createDirectClient} from '@quilted/trpc/server';

const client = createDirectClient(appRouter, {links: [loggerLink()]});
```

### `directLink()`

The tRPC link that `createDirectClient()` uses. Add it as the final link in a client you create yourself:

```ts
import {createTRPCClient} from '@trpc/client';
import {directLink} from '@quilted/trpc/server';

const client = createTRPCClient<typeof appRouter>({
  links: [directLink(appRouter)],
});
```

Results never leave the process, so `directLink()` doesn’t run your data transformer in either direction: procedures return values as-is, and transformers like superjson work unchanged on your HTTP links.

### Context

Direct calls skip your `createContext` function: every procedure runs with an empty context object (`{}`). If your procedures read from context, like the current user or a database handle, make them handle that case during server rendering.

## Learn more

- [tRPC guide](../../documentation/integrations/trpc.md)
