# GraphQL

Use GraphQL in a Quilt app with type-safe `.graphql` imports, a tiny built-in client that server-renders and hydrates, typed resolvers for your own API, and schema-aware test fixtures.

Quilt's GraphQL support is spread over a few packages, and you'll mostly reach them through `@quilted/quilt`:

| Package                   | What it does                                                                                        | Import it from                                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `@quilted/graphql`        | Fetch functions, `GraphQLClient`, `GraphQLCache`, resolver builders, and testing utilities          | `@quilted/quilt/graphql`, `@quilted/quilt/graphql/server`, `@quilted/quilt/graphql/testing` |
| `@quilted/preact-graphql` | Preact hooks: `useGraphQLQuery()`, `useGraphQLMutation()`, and friends                              | `@quilted/quilt/graphql`                                                                    |
| `@quilted/graphql-tools`  | The `quilt-graphql-typescript` CLI, which generates TypeScript types from your schema and documents | Your workspace's dev dependencies                                                           |

Quilt's Vite and Rollup plugins also compile `.graphql` files, so you can `import` queries directly.

> [!TIP]
> Starting a new project? Run `pnpm create @quilted app --template graphql` to get an app with a GraphQL schema, resolvers, an API endpoint, and type generation already set up. This guide walks through the same pieces.

## Install

```bash
pnpm add --save-dev graphql @quilted/graphql-tools
```

`graphql` is the reference GraphQL implementation, used to execute queries on your server. `@quilted/graphql-tools` is only needed at development time.

## Write `.graphql` files

Put your schema in a `.graphql` file:

```graphql title="graphql/schema.graphql"
type Person {
  name: String!
}

type Query {
  me: Person!
}

schema {
  query: Query
}
```

Write each operation in its own file, next to the component that uses it:

```graphql title="features/home/HomeQuery.graphql"
query Home {
  me {
    name
  }
}
```

When you import a `.graphql` file, Quilt's build turns it into a small operation object containing a stable hashed `id`, the operation's `name` and `type`, and its minified `source`. Unused fragments are stripped out. You can share fragments between documents with `#import './PersonFragment.graphql'` lines at the top of a file.

## Generate types

`@quilted/graphql-tools` reads a `graphql.config.ts` at the root of your workspace. This is the one the GraphQL template writes:

```ts title="graphql.config.ts"
import {type Configuration} from '@quilted/graphql-tools/configuration';

const configuration: Configuration = {
  schema: 'app/graphql/schema.graphql',
  documents: ['app/**/*.graphql'],
  extensions: {
    quilt: {
      // Also write a `schema.ts` module exporting the schema source and a
      // `Schema` type, for use in resolvers and tests.
      schema: [{kind: 'definitions', outputPath: 'app/graphql/schema.ts'}],
    },
  },
};

export default configuration;
```

Then run the generator. Add `--watch` to regenerate whenever a `.graphql` file changes:

```bash
pnpm exec quilt-graphql-typescript
pnpm exec quilt-graphql-typescript --watch
```

For every document, this writes a sibling `.d.ts` file. `HomeQuery.graphql` gets `HomeQuery.graphql.d.ts`, which types the default export as a `GraphQLOperation<HomeQueryData, HomeQueryVariables>`. These files are build output, so add `*.graphql.d.ts` and the generated `schema.ts` to your `.gitignore`. Type generation isn't part of `build` or `develop`, so run it before `type-check`, for example in a script in your workspace's `package.json`.

> [!TIP]
> Generated files import their types from `@quilted/graphql` by default. If your app only depends on `@quilted/quilt`, pass `--package @quilted/quilt/graphql` so the imports resolve.

## Set up the client

Provide a `GraphQLClient` to your app through `QuiltFrameworkContext`. A client bundles a fetch function with a `GraphQLCache`. `QuiltFrameworkContext` serializes that cache into server-rendered HTML and restores it in the browser.

The template creates a different client per environment. The browser sends operations over HTTP, while the server runs them in-process, with no network round trip:

```ts title="context/browser.ts"
import {createGraphQLFetch, GraphQLClient} from '@quilted/quilt/graphql';

// ...inside BrowserAppContext's constructor:
this.graphql = new GraphQLClient(createGraphQLFetch({url: '/api/graphql'}));
```

```ts title="context/server.ts"
import {GraphQLClient} from '@quilted/quilt/graphql';

// ...inside ServerAppContext's constructor:
this.graphql = new GraphQLClient(async (...args) => {
  // Loaded lazily so the schema and resolvers stay out of the browser bundle.
  const {performGraphQLOperation} = await import('../server/graphql.ts');
  return performGraphQLOperation(...args);
});
```

```tsx title="App.tsx"
<QuiltFrameworkContext
  navigation={context.navigation}
  localization={context.localization}
  graphql={context.graphql}
>
  {/* routes */}
</QuiltFrameworkContext>
```

## Query from components

`useGraphQLQuery()` runs a query through the client in context, caches the result, and **suspends** until data is available, both during server rendering and in the browser:

```tsx title="features/home/Home.tsx"
import {useGraphQLQuery} from '@quilted/quilt/graphql';

import homeQuery from './HomeQuery.graphql';

export default function Home() {
  const query = useGraphQLQuery(homeQuery);

  const me = query.result?.data?.me;

  return <p>{me ? `Hello ${me.name}!` : 'Hello!'}</p>;
}
```

The returned object is a `GraphQLQuery`, which is an [`AsyncAction`](../features/async.md) backed by signals. Reading `query.result` (or `query.value`, `query.status`, `query.isRunning`) re-renders the component when it changes. Pass variables with `useGraphQLQuery(query, {variables: {id}})`. Variables can be plain values or signals. When variables change, the query reruns.

Other useful options:

- `suspend: false` renders immediately and fills in the data when it arrives.
- `active: false` holds off fetching until you're ready.
- `cache: false` bypasses the shared cache.
- `key` and `tags` control how results are stored in the cache.

To force a refetch, call `query.rerun()`.

### Preload in route loaders

To avoid a waterfall, where the async component loads first and only then starts its query, start the query from the route's `load()` function. The template does this:

```tsx title="App.tsx"
routeWithAppContext('/', {
  async load({context: {graphql}}) {
    await Promise.all([Home.load(), graphql.cache?.query(homeQuery)]);
  },
  render: <Home />,
});
```

`GraphQLCache.query()` stores the result under the same key `useGraphQLQuery()` reads, so the component renders right away with cached data.

## Mutations

`useGraphQLMutation()` returns a `GraphQLMutation`, which is an `AsyncAction` you can run with variables:

```tsx
import {useGraphQLMutation} from '@quilted/quilt/graphql';

import renameMutation from './RenameMutation.graphql';

export function RenameButton() {
  const rename = useGraphQLMutation(renameMutation);

  return (
    <button
      disabled={rename.isRunning}
      onClick={() => rename.run({name: 'Molly'})}
    >
      Rename
    </button>
  );
}
```

## Build the API

On the server, `createGraphQLResolverBuilder()` gives you resolver helpers typed against the generated `Schema`, and `createGraphQLSchema()` turns your schema source and resolvers into an executable schema for `graphql-js`:

```ts title="server/graphql.ts"
import {graphql} from 'graphql';
import {
  toGraphQLSource,
  type GraphQLRun,
  type GraphQLResult,
} from '@quilted/quilt/graphql';
import {
  createGraphQLSchema,
  createGraphQLResolverBuilder,
} from '@quilted/quilt/graphql/server';

import schemaSource, {type Schema} from '../graphql/schema.ts';

// Maps GraphQL types to the "base" objects their resolvers receive.
interface GraphQLValues {
  Person: {};
}

const {createResolver, createQueryResolver} = createGraphQLResolverBuilder<
  Schema,
  GraphQLValues
>();

const Query = createQueryResolver({
  me: () => ({}),
});

const Person = createResolver('Person', {
  name: async () => 'Winston',
});

const schema = createGraphQLSchema(schemaSource, {Query, Person});

export const performGraphQLOperation: GraphQLRun<{}> = async (
  operation,
  options,
) => {
  const result = await graphql({
    schema,
    source: toGraphQLSource(operation),
    variableValues: options?.variables as Readonly<{}>,
  });

  return result as GraphQLResult<any>;
};
```

Expose it to the browser from your [Hono server](./hono.md), before the route that renders your app:

```tsx title="server.tsx"
app.post('/api/graphql', async (c) => {
  const request = c.req.raw;

  const [{query, operationName, variables}, {performGraphQLOperation}] =
    await Promise.all([request.json(), import('./server/graphql.ts')]);

  const result = await performGraphQLOperation(query, {
    variables,
    operationName,
  });

  return Response.json(result);
});
```

`createGraphQLResolverBuilder()` takes a third type parameter for resolver context, such as a database handle. Pass the value as `contextValue` when calling `graphql()`. The [databases guide](./drizzle-and-databases.md) shows this pattern.

## Using an external GraphQL API

If your API lives elsewhere, use `createGraphQLFetch()` in both environments with an absolute URL:

```ts
import {createGraphQLFetch, GraphQLClient} from '@quilted/quilt/graphql';

const graphql = new GraphQLClient(
  createGraphQLFetch({
    url: 'https://api.example.com/graphql',
    headers: {'X-Client': 'web'},
  }),
);
```

`createGraphQLFetch()` also accepts `method: 'GET'` and per-operation functions for `url`, `method`, and `headers`. It also supports persisted operations through `source: false` and `extensions`. For servers that support `@defer` and `@stream`, use `createGraphQLStreamingFetch()`.

> [!NOTE]
> Production builds of an app write a manifest to `build/manifests/graphql*.json` that maps every operation's `id` to its source. Load it on your server to support persisted operations, so the browser only needs to send the `id`.

## Testing

`@quilted/quilt/graphql/testing` includes a `GraphQLController` for mock results and `createGraphQLFiller()`, which builds type-safe fake data from your schema:

```ts title="tests/graphql.ts"
import {
  GraphQLController,
  createGraphQLSchema,
  createGraphQLFiller,
} from '@quilted/quilt/graphql/testing';

import schemaSource from '../graphql/schema.ts';
import homeQuery from '../features/home/HomeQuery.graphql';

export const fillGraphQL = createGraphQLFiller(
  createGraphQLSchema(schemaSource),
);

const controller = new GraphQLController();
controller.mock(fillGraphQL(homeQuery, {me: {name: 'Winston'}}));
```

Fields you don't specify are filled with random values that match your schema's types. Thanks to the generated types, TypeScript rejects partial data that doesn't match the query.

## Gotchas

- **Use absolute URLs for HTTP fetches during server rendering.** A relative `url` like `/api/graphql` only works in the browser. On the server, either run operations in-process (as the template does) or build an absolute URL from the request.
- **Keep the schema out of the browser.** Import resolvers only from server code, and use a dynamic `import()` like the template does, so `graphql-js` and your resolvers never end up in a browser bundle.
- **Create one client per request on the server.** Each `GraphQLClient` has its own cache, and that cache is serialized into the page. Sharing one client between requests would leak data between users.
- **TanStack Query instead?** If you'd rather manage GraphQL data with TanStack Query, `@quilted/react-query` provides GraphQL hooks of its own. See the [TanStack Query guide](./tanstack-query.md#graphql-with-tanstack-query).

## Next steps

- Learn about the [`AsyncAction`](../features/async.md) primitive behind `GraphQLQuery`.
- Read how [routing](../features/routing.md) `load()` functions preload data and code.
- Background reading: [GraphQL in Quilt](../technology/graphql.md).
