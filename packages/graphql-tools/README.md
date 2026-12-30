# `@quilted/graphql-tools`

Development-time GraphQL tooling for Quilt: a fast CLI that generates TypeScript types for your `.graphql` files, and a Rollup plugin that imports them as small, minified operations.

## Installation

```bash
# npm
npm install @quilted/graphql-tools graphql --save-dev
# pnpm
pnpm add --save-dev @quilted/graphql-tools graphql
# yarn
yarn add @quilted/graphql-tools graphql --dev
```

The GraphQL app template (`pnpm create @quilted app --template graphql`) already includes this package and a `graphql.config.ts`.

## Usage

### TypeScript

The `quilt-graphql-typescript` command reads a [`graphql-config`](https://the-guild.dev/graphql/config) file at the root of your workspace. Use the `Configuration` type from `@quilted/graphql-tools/configuration` to write it in TypeScript:

```ts
// graphql.config.ts
import {type Configuration} from '@quilted/graphql-tools/configuration';

const configuration: Configuration = {
  schema: 'app/graphql/schema.graphql',
  documents: ['app/**/*.graphql'],
  extensions: {
    quilt: {
      // Also write a `schema.ts` module with the schema source and its types.
      schema: [{kind: 'definitions', outputPath: 'app/graphql/schema.ts'}],
    },
  },
};

export default configuration;
```

Then run the generator. It writes a `.graphql.d.ts` file next to every document, typing its default export as a `GraphQLOperation` with the right data and variables:

```bash
pnpm exec quilt-graphql-typescript
# Regenerate whenever a `.graphql` file changes:
pnpm exec quilt-graphql-typescript --watch
# Import the generated types from a package other than `@quilted/graphql`:
pnpm exec quilt-graphql-typescript --package @quilted/quilt/graphql
```

The `quilt` extension also accepts `documents` output options, and `customScalars` to map your schema’s custom scalars to TypeScript types. You can also pass `projects` instead of a single `schema` to configure several GraphQL projects in one file.

To run the generator from code, use `createBuilder()` from `@quilted/graphql-tools/typescript`.

### Bundling

`@quilted/graphql-tools/rollup` exports a `graphql()` Rollup plugin that turns `.graphql` and `.gql` imports into minified `GraphQLOperation` objects, including any `#import`ed fragments:

```js
// rollup.config.js
import {graphql} from '@quilted/graphql-tools/rollup';

export default {
  input: 'index.ts',
  plugins: [graphql()],
};
```

It accepts `format` (`'operation'` or `'string'`), `includeSource`, and a `manifest` path to write a JSON manifest of every operation. Quilt’s own builds already handle `.graphql` files through [`@quilted/rollup`](../rollup/README.md) and [`@quilted/vite`](../vite/README.md), so you only need this plugin in a custom Rollup setup.

### Jest

`@quilted/graphql-tools/jest` is a Jest transformer for `.graphql` and `.gql` files. Each file becomes a module exporting a `GraphQLOperation` (`{id, name, source}`), with `#import`ed fragments resolved relative to the importing file:

```js
// jest.config.js
export default {
  transform: {
    '\\.(gql|graphql)$': '@quilted/graphql-tools/jest',
  },
};
```

Vitest users don’t need it: Quilt’s Vite plugin already handles `.graphql` imports.

The package root also exports the lower-level transforms: `toGraphQLOperation()`, `cleanGraphQLDocument()`, `extractGraphQLImports()`, and `minifyGraphQLSource()`.

### Fixtures and testing

Utilities for mocking GraphQL results in tests, `GraphQLController` and `createGraphQLFiller()`, live in [`@quilted/graphql`](../graphql/README.md) under `@quilted/graphql/testing`, and are re-exported from `@quilted/quilt/graphql/testing`. See the [GraphQL guide’s testing section](../../documentation/integrations/graphql.md#testing).

## Learn more

- [GraphQL integration guide](../../documentation/integrations/graphql.md)
- [GraphQL in Quilt](../../documentation/technology/graphql.md)

## History

This package is basically an simplified amalgamation of a few of Shopify’s GraphQL libraries:

- The TypeScript type generation of [`graphql-typescript-definitions`](https://github.com/Shopify/graphql-tools-web/tree/main/packages/graphql-typescript-definitions) (through the `quilt-graphql-typescript` executable)
- The GraphQL operation “filler” (now `createGraphQLFiller()` in `@quilted/graphql/testing`) from [`graphql-fixtures`](https://github.com/Shopify/graphql-tools-web/tree/main/packages/graphql-fixtures)
- The non-Apollo parts of [`graphql-testing`](https://github.com/Shopify/quilt/tree/master/packages/graphql-testing)

However, these simplifications mean that this package has the following differences from the ones listed above:

- Its type generation relies on the latest `graphql-config` configuration file format
- It generates types for Quilt’s `GraphQLOperation` objects, not a `DocumentNode`, and therefore does not work with Apollo
- It generates a significantly different structure for nested types in a GraphQL operation that should make those types much easier to access and reason about
- The GraphQL controller, which is used to simulate GraphQL resolution in tests, automatically resolves GraphQL operations by default. This is unlike the `createGraphQLFactory` function from `graphql-testing`, where operations needed to be manually resolved with `graphql.resolveAll()`. The mock GraphQL controller also does not support wrapping every GraphQL resolution; this is generally not needed when the GraphQL resolution can happen without additional user intervention, as existing `act()` calls will typically already be wrapping the operations.
