# Thank you

Quilt stands on the shoulders of many excellent open source projects, and we’re grateful to everyone who builds and maintains them.

## Rendering and state

- **[Preact](https://preactjs.com)** renders every Quilt app, and [`preact/compat`](https://preactjs.com/guide/v10/switching-to-preact) powers Quilt’s React compatibility layer.
- **[`preact-render-to-string`](https://github.com/preactjs/preact-render-to-string)** handles server-side rendering of apps and emails.
- **[Preact Signals](https://github.com/preactjs/signals)** provides the reactive state primitives used throughout Quilt’s APIs.
- **[Prefresh](https://github.com/preactjs/prefresh)** gives Quilt apps hot module reloading during development.

## Servers

- **[Hono](https://hono.dev)** is the HTTP framework behind Quilt app servers and services, along with **[`@hono/node-server`](https://github.com/honojs/node-server)** for running them on Node.js.
- **[Node.js](https://nodejs.org)** runs Quilt’s tooling, and its built-in type stripping runs TypeScript scripts directly.

## Building

- **[Vite](https://vite.dev)** runs Quilt’s development server and test environment.
- **[Rollup](https://rollupjs.org)** produces Quilt’s production builds, along with a family of official plugins: [`@rollup/plugin-node-resolve`](https://github.com/rollup/plugins/tree/master/packages/node-resolve), [`@rollup/plugin-commonjs`](https://github.com/rollup/plugins/tree/master/packages/commonjs), [`@rollup/plugin-babel`](https://github.com/rollup/plugins/tree/master/packages/babel), [`@rollup/plugin-alias`](https://github.com/rollup/plugins/tree/master/packages/alias), [`@rollup/plugin-replace`](https://github.com/rollup/plugins/tree/master/packages/replace), and [`@rollup/plugin-json`](https://github.com/rollup/plugins/tree/master/packages/json).
- **[Babel](https://babeljs.io)** compiles TypeScript and JSX, and transpiles code for each browser target with `@babel/preset-env`.
- **[esbuild](https://esbuild.github.io)** handles fast transforms and minification.
- **[Lightning CSS](https://lightningcss.dev)** processes and minifies CSS.
- **[Browserslist](https://browsersl.ist)**, [`browserslist-useragent-regexp`](https://github.com/browserslist/browserslist-useragent-regexp), and **[MDN’s browser-compat-data](https://github.com/mdn/browser-compat-data)** let Quilt build and serve assets for multiple browser targets.
- **[SystemJS](https://github.com/systemjs/systemjs)** loads modules in browsers that don’t support native ES modules.
- **[`es-module-lexer`](https://github.com/guybedford/es-module-lexer)**, **[`magic-string`](https://github.com/Rich-Harris/magic-string)**, [`rollup-plugin-esbuild`](https://github.com/egoist/rollup-plugin-esbuild), [`rollup-plugin-node-externals`](https://github.com/Septh/rollup-plugin-node-externals), and [`rollup-plugin-visualizer`](https://github.com/btd/rollup-plugin-visualizer) help with the details of transforming and analyzing bundles.

## Language and data

- **[TypeScript](https://www.typescriptlang.org)** is the language Quilt is written in, and checks every project in the workspace.
- **[GraphQL.js](https://github.com/graphql/graphql-js)** parses and executes GraphQL, and **[GraphQL Tools](https://the-guild.dev/graphql/tools)** loads schemas and documents for Quilt’s type generation.
- Quilt’s GraphQL tooling is a simplified descendant of Shopify’s **[graphql-tools-web](https://github.com/Shopify/graphql-tools-web)** and **[Quilt](https://github.com/Shopify/quilt)** libraries.

## Testing and quality

- **[Vitest](https://vitest.dev)** runs unit tests, and **[jsdom](https://github.com/jsdom/jsdom)** gives them a browser-like environment.
- **[Playwright](https://playwright.dev)** drives the browsers in Quilt’s end-to-end tests.
- **[Jest’s `expect`](https://jestjs.io/docs/expect)** and **[`jest-matcher-utils`](https://github.com/jestjs/jest/tree/main/packages/jest-matcher-utils)** power Quilt’s custom test matchers.
- **[Prettier](https://prettier.io)** formats every file in the repository.

## Integrations

- **[tRPC](https://trpc.io)** and **[TanStack Query](https://tanstack.com/query)** ([tRPC integration](./integrations/trpc.md)), **[htmx](https://htmx.org)** ([htmx integration](./integrations/htmx.md)), and the **[Cloudflare Workers](https://workers.cloudflare.com)** ([deployment guide](./deploy/cloudflare.md)) and **[Deno](https://deno.com)** runtimes are the libraries and platforms Quilt’s integrations connect to.

## Releasing and tooling

- **[pnpm](https://pnpm.io)** manages the workspace and its dependencies.
- **[Changesets](https://github.com/changesets/changesets)** manages versioning and changelogs (see [Versioning](./versioning.md)).
- **[`prompts`](https://github.com/terkelg/prompts)**, **[`arg`](https://github.com/vercel/arg)**, and **[`colorette`](https://github.com/jorgebucaran/colorette)** power the `@quilted/create` command line interface.

## And you

Thank you for trying Quilt. If something doesn’t work the way you expect, please [open an issue](https://github.com/lemonmade/quilt/issues/new) — it helps make Quilt better for everyone.
