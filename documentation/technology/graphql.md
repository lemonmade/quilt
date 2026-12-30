# GraphQL

Quilt treats [GraphQL](https://graphql.org) as an optional but first-class way to fetch data, with a lightweight client, server-rendering support, and TypeScript types generated straight from your queries.

## Why GraphQL?

GraphQL lets each component describe exactly the data it needs, in a file that lives right next to the component. A typed schema sits between your frontend and backend, so tooling can verify every query before it ever runs. That combination fits Quilt’s [type safety](../priorities.md#type-safety) and [performance](../priorities.md#performance) priorities well: queries are checked at build time, and only the data you ask for is sent over the network.

You don’t have to use GraphQL with Quilt. Quilt works just as well with plain `fetch()` calls, [tRPC](../integrations/trpc.md), or [TanStack Query](https://tanstack.com/query/latest). But if you do choose GraphQL, Quilt tries to make the whole loop — writing operations, fetching them during server rendering, and testing components that use them — feel seamless.

## What Quilt provides

- **A small client.** [`@quilted/graphql`](/packages/graphql) includes a `GraphQLClient`, a cache, and helpers for running operations over `fetch()`. Preact hooks like `useGraphQLQuery()` are available from `@quilted/quilt/graphql`.
- **`.graphql` file imports.** Quilt’s Vite and Rollup plugins let you import `.graphql` files directly, turning each into an operation object (with a stable, hashed `id`) at build time.
- **Type generation.** [`@quilted/graphql-tools`](/packages/graphql-tools) reads your schema and operations (configured with a `graphql.config.ts` file) and generates TypeScript types for them, so `query.result.data` is fully typed.
- **Schema and resolver helpers.** `@quilted/quilt/graphql/server` includes utilities for building a type-safe GraphQL schema in JavaScript, which the GraphQL app template uses for its API.
- **Testing utilities.** `@quilted/quilt/graphql/testing` helps you provide fake GraphQL results in tests.

Here’s what a component using a GraphQL query looks like, from Quilt’s GraphQL app template:

```graphql title="features/home/HomeQuery.graphql"
query Home {
  me {
    name
  }
}
```

```tsx title="features/home/Home.tsx"
import {useGraphQLQuery} from '@quilted/quilt/graphql';

import styles from './Home.module.css';
import homeQuery from './HomeQuery.graphql';

export default function Home() {
  const query = useGraphQLQuery(homeQuery);

  const me = query.result?.data?.me;
  const greeting = me ? `Hello ${me.name}!` : 'Hello!';

  return <div className={styles.Home}>{greeting}</div>;
}
```

## Getting started

The quickest way to try GraphQL with Quilt is the **GraphQL** app template:

```bash
pnpm create @quilted app --template graphql
```

For the complete guide — configuring type generation, setting up the client, fetching during server rendering, and testing — see [Using GraphQL](../integrations/graphql.md).

## History

Quilt’s GraphQL tooling grew out of a set of libraries originally built at Shopify, including [`graphql-typescript-definitions`](https://github.com/Shopify/graphql-tools-web/tree/main/packages/graphql-typescript-definitions) and [`graphql-fixtures`](https://github.com/Shopify/graphql-tools-web/tree/main/packages/graphql-fixtures). Quilt’s versions are simpler, follow the [`graphql-config`](https://the-guild.dev/graphql/config) file format, and don’t depend on Apollo.
