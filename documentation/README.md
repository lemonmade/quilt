# Quilt documentation

Quilt is pieced together from small, focused parts. Start with the basics, or jump straight to the square you need.

<!--
This file is the table of contents for the docs site (sites/docs). Each `##`
heading is a sidebar section, and each list item is a page, in order; the link
text is the sidebar label. Every page in `documentation/` must be listed here —
`pnpm docs.check` fails otherwise.
-->

## Start here

- [Getting started](./getting-started.md)
- [Priorities](./priorities.md)
- [Development tools](./tools.md)
- [Versioning](./versioning.md)

## Projects

- [Workspaces and projects](./projects/README.md)
- [Apps](./projects/apps/README.md)
  - [Application conventions](./projects/apps/conventions.md)
  - [Browser builds](./projects/apps/browser.md)
  - [App server builds](./projects/apps/server.md)
- [Packages](./projects/packages/README.md)
  - [Package builds](./projects/packages/builds.md)
- [Services](./projects/services/README.md)

## Features

- [Routing](./features/routing.md)
- [Asynchronous code](./features/async.md)
- [HTML document](./features/html.md)
- [HTTP](./features/http.md)
- [Server rendering](./features/server-rendering.md)
- [Static rendering](./features/static-rendering.md)
- [Localization](./features/localization.md)
- [Styles](./features/styles.md)
- [GraphQL](./features/graphql.md)
- [Web workers](./features/workers.md)
- [Performance](./features/performance.md)
- [Type checking](./features/type-checking.md)
- [Linting and formatting](./features/linting.md)
- [Developing apps](./features/developing/apps.md)
- [Developing packages](./features/developing/packages.md)
- [Developing services](./features/developing/services.md)

## Build tools

- [Vite](./build-tools/vite.md)
- [Cloudflare’s Vite plugin](./build-tools/cloudflare-vite-plugin.md)
- [Rollup](./build-tools/rollup.md)
- [Vitest](./build-tools/vitest.md)
- [TypeScript](./build-tools/typescript.md)
- [Deno and other runtimes](./build-tools/deno-and-other-runtimes.md)

## Libraries

- [Hono](./integrations/hono.md)
- [Tailwind CSS](./integrations/tailwind.md)
- [TanStack Query](./integrations/tanstack-query.md)
- [GraphQL](./integrations/graphql.md)
- [tRPC](./integrations/trpc.md)
- [Preact Signals](./integrations/preact-signals.md)
- [React libraries](./integrations/react-libraries.md)
- [htmx](./integrations/htmx.md)
- [Cloudflare Workers](./integrations/cloudflare.md)
- [Databases and Drizzle](./integrations/drizzle-and-databases.md)
- [Web workers and threads](./integrations/threads.md)
- [Email](./integrations/email.md)
- [Core Web Vitals](./integrations/web-vitals.md)

## Deploy

- [Cloudflare](./deploy/cloudflare.md)
- [Node.js](./deploy/node.md)
- [Fly.io](./deploy/fly.md)

## Under the hood

- [Technology](./technology/README.md)
- [Preact](./technology/preact.md)
- [TypeScript](./technology/typescript.md)
- [GraphQL](./technology/graphql.md)
- [Thank you](./thank-you.md)
