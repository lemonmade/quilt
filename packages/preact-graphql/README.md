# `@quilted/preact-graphql`

Lightweight Preact hooks for GraphQL queries and mutations, with signal-based results, suspense, caching and server rendering support.

## Installation

```bash
# npm
npm install @quilted/preact-graphql --save
# pnpm
pnpm add @quilted/preact-graphql
# yarn
yarn add @quilted/preact-graphql
```

Most apps use this package through `@quilted/quilt/graphql` (and `@quilted/quilt/graphql/testing` for tests), which re-export everything here. This package also re-exports all of [`@quilted/graphql`](../graphql), so `GraphQLClient`, `GraphQLCache` and `createGraphQLFetch()` are available from it too.

## Usage

### Providing a client

Hooks in this package read a GraphQL client from `QuiltContext`. Any object with `fetch` and `cache` properties works, but you’ll usually pass a `GraphQLClient` to `QuiltFrameworkContext`:

```tsx
import {GraphQLClient, createGraphQLFetch} from '@quilted/preact-graphql';
import {QuiltFrameworkContext} from '@quilted/quilt/context';

const graphql = new GraphQLClient(createGraphQLFetch({url: '/api/graphql'}));

export function App() {
  return (
    <QuiltFrameworkContext graphql={graphql}>
      <Home />
    </QuiltFrameworkContext>
  );
}
```

`QuiltFrameworkContext` serializes the client’s cache into server-rendered HTML and restores it in the browser.

### Queries

`useGraphQLQuery()` runs a query, caches the result, and suspends until data is available. It returns a `GraphQLQuery`, an async action backed by signals, so reading its properties re-renders the component when they change:

```tsx
import {useGraphQLQuery} from '@quilted/preact-graphql';

import productQuery from './ProductQuery.graphql';

export function Product({id}: {id: string}) {
  const query = useGraphQLQuery(productQuery, {variables: {id}});
  const product = query.result?.data?.product;

  return <h1>{product?.title}</h1>;
}
```

Options include `variables` (a value or a signal), `suspend`, `active`, `cache`, `key`, `tags`, `signal` and `fetch`. Call `query.rerun()` to fetch again.

Two helpers work with the returned query:

- `useGraphQLQueryData(query)` returns the query’s `data`, suspending while it loads and throwing if it failed.
- `useGraphQLQueryRefetchOnMount(query, dependencies?)` reruns the query when the component mounts, or when `dependencies` change.

### Mutations

`useGraphQLMutation()` returns a `GraphQLMutation` that you run with variables:

```tsx
import {useGraphQLMutation} from '@quilted/preact-graphql';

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

### Lower-level access

`useGraphQLFetch()` (also exported as `useGraphQLRun()`) returns the client’s fetch function, and `useGraphQLCache()` returns its cache. Both throw when no client is in context, unless you pass `{optional: true}`.

### Testing

The `@quilted/preact-graphql/testing` entry re-exports the testing utilities from `@quilted/graphql/testing`, like `GraphQLController` and `createGraphQLFiller()`, and adds a `GraphQLTesting` component that provides a controller to your components:

```tsx
import {render} from '@quilted/preact-testing';
import {
  GraphQLController,
  GraphQLTesting,
} from '@quilted/preact-graphql/testing';

const controller = new GraphQLController();
controller.mock({
  operation: productQuery,
  result: {product: {title: 'Socks'}},
});

const product = render(
  <GraphQLTesting controller={controller}>
    <Product id="1" />
  </GraphQLTesting>,
);
```

## Learn more

- [Using GraphQL](../../documentation/integrations/graphql.md)
- [GraphQL in Quilt](../../documentation/technology/graphql.md)
- [Asynchronous code](../../documentation/features/async.md)
